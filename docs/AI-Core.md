# Redia Coach — AI 教學引擎核心說明

本文件記錄專案中 AI 教學引擎的設計、資料流、介面、提示詞與注意事項，方便開發者維護與擴充。

## 1. 目標

- 最小閉環：使用者觸發 → 螢幕截圖 + 網格 → 傳至 OpenAI → 串流解析 → Overlay 即時顯示。
- 模型輸出採結構化（Structured Outputs），前端可穩定渲染 `chatText` 與 `tooltips`，同步更新課程記憶（`newMemory`）。

## 2. 觸發與整體流程

- 觸發來源：Overlay「下一步」按鈕（僅在課程存在且 `status === '進行中'` 時顯示）。
- 流程：
  1. Overlay 觸發 IPC `ai:run`
  2. Main 擷取主螢幕截圖 → 疊加 100px 網格與座標
  3. 將處理後圖片與上下文傳給 OpenAI Responses API（串流）
  4. 串流過程以 partial-json 增量解析，持續透過 `ai:partial` 更新 Overlay
  5. 串流結束以 `ai:final` 傳遞最終 JSON；僅此時將 `newMemory` 寫入 `courseStore`

## 3. 模組分層與主要檔案

- 主協調器：`src/main/services/aiOrchestrator.ts`
  - 截圖（`capturePrimaryDisplay`）→ 網格疊加（`drawGridOverlay`）→ 呼叫 `TutorEngine.stream()` 串流 → partial-json 解析 → IPC 廣播
- AI 引擎：`src/main/ai/engine.ts`
  - OpenAI Responses API 串流（`zodTextFormat`），模型預設：`gpt-5-mini`
- 結構定義：`src/main/ai/schema.ts`
  - `AiDecision` 與 `AiTooltip` 的 zod schema 與 JSON Schema
- 提示詞：`src/main/ai/prompt.ts`
  - 系統提示詞 `SYSTEM_PROMPT` 與使用者訊息模板 `USER_INSTRUCTION_TEMPLATE`
- 截圖與網格：
  - `src/main/utils/capture.ts`（`screenshot-desktop` 擷取 PNG）
  - `src/main/utils/imageGrid.ts`（`sharp` 疊加 100px 網格與座標數字）
- Overlay 呈現：`src/renderer/src/overlay/overlayApp.tsx`
  - 訂閱 `ai:partial` / `ai:final` / `ai:error`，即時渲染 `chatText` 與 `tooltips`
- IPC 橋接（預載）：`src/preload/index.ts`
  - `aiNextStep()` 觸發 `ai:run`；訂閱 AI 串流事件

## 4. IPC 事件

- 觸發：
  - `ai:run`（send）Overlay → Main：啟動 AI 思考
- 串流更新（Main → Overlay）：
  - `ai:partial`：增量 JSON 片段（`{ patch?: object; raw?: string }`）
  - `ai:final`：最終 JSON（`{ decision?: object; raw?: string }`）
  - `ai:error`：錯誤（`{ message: string; raw?: string }`）

## 5. 結構化輸出（Structured Outputs）

- 型別（共用）：`src/shared/types.ts`

  ```ts
  export type AiTooltipText = {
    type: 'text'
    text: string
    x: number
    y: number
    fontSize?: number | null
    color?: string | null
  }

  export type AiTooltipMark = {
    type: 'mark'
    x: number
    y: number
    width: number
    height: number
    color?: string | null
    displayText?: string | null
    textFontSize?: number | null
    textColor?: string | null
  }

  export type AiTooltip = AiTooltipText | AiTooltipMark

  export type AiDecision = {
    noAction: boolean
    chatText: string | null
    tooltips: AiTooltip[] | null
    newMemory: string | null
    currentStep: string | null
  }
  ```

- Zod Schema：`src/main/ai/schema.ts`
  - 依照 Structured Outputs 規範，所有欄位 required，選填以 `null` 表示（而非 `.optional()`）。
  - 規範參考：`https://platform.openai.com/docs/guides/structured-outputs`

## 6. 提示詞（摘要）

- `SYSTEM_PROMPT` 核心原則：
  - 圖片已疊 100px 網格，座標以像素（整數）表示。
  - `tooltips`、`chatText` 若未想改動，輸出 `null`；若要清空提示，輸出空陣列 `[]`。
  - 簡潔直指行動；高風險操作（刪除/付款/權限變更）需給替代路徑或確認。
- `USER_INSTRUCTION_TEMPLATE(goal, currentStep, notes)`：
  - 將課程目標、目前步驟、備註整合為文字上下文，與圖片一起提供模型。

## 7. 串流與部分解析

- 使用 OpenAI Responses API 串流（`.responses.stream()`）。
- 事件：
  - `response.output_text.delta`：字串片段 → 以 `partial-json` 嘗試解析增量，將存在的鍵以 `ai:partial` 丟給 Overlay。
  - `response.output_text.done`：字串完成 → 最終 parse，透過 `ai:final` 廣播；此時若 `newMemory` 為非空字串，才寫入 `courseStore.appendMemory(newMemory)`。
- 設計要點：避免在增量階段保存 `newMemory`（半句片段）。

## 8. Overlay 呈現規則

- `chatText`：右上角固定顯示；若為 `null` 表示不改動現有內容。
- `tooltips`：
  - 若輸出為陣列 → 視為「全量替換」舊提示（畫面清空後再渲染新提示）。
  - 若為 `null` → 不改動現有提示。
  - 支援 `text` 與 `mark` 兩種提示：
    - `text` 直接畫文字；`fontSize` 與 `color` 可為 `null`。
    - `mark` 畫框 +（可選）框內文字；`color`、`displayText`、`textFontSize`、`textColor` 可為 `null`。
- Debug：左下角小字顯示串流 JSON 原文（便於除錯）。

## 9. 依賴與環境

- 依賴：
  - `openai`（Responses API + `zodTextFormat`）
  - `zod`（結構定義）
  - `screenshot-desktop`（螢幕截圖）
  - `sharp`（網格疊加）
  - `partial-json`（串流增量解析）
- 環境變數：
  - 目前程式碼讀取：`import.meta.env.VITE_OPENAI_API_KEY`
  - 若需改用系統環境變數，可切換至 `process.env.OPENAI_API_KEY`

## 10. 錯誤處理

- 串流過程：
  - 解析失敗的片段（JSON 尚未成形）會被忽略，但仍以 `ai:partial` 傳遞 `raw` 供 debug。
  - 例外會以 `ai:error` 廣播。

## 11. 擴充方向

- 將 `currentStep` 與課程步驟映射，成功後自動推進 `course.progress`。
- 多螢幕支援與目標螢幕指定。
- 風險操作的「保護模式」：攔截點擊 + 二次確認。
- 內容 DSL 與作者工具接軌（`GuideScript`）。

## 12. 開發小抄

- 開發啟動：`npm run dev`
- 建置：`npm run build`
- 測試流程：在主畫面選課 → 進行中 → Overlay 左上角按「下一步」→ 觀察右上角 `chatText`、畫面提示與左下角 debug 串流。
