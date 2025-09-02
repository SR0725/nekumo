# Nekumo — 沉浸式家教（RPG化）產品需求文件（PRD）

**版本**：v1.0（MVP）
**狀態**：草案 → 可直接落地
**日期**：2025-08-14
**產品 / 負責**：Nekumo（nekumo.app）

---

## 0. 開門見山（產品一句話）

把「學習步驟」變成像打 RPG 一樣的**任務關卡**。Nekumo 透過 **Vision LLM + Electron** 讀取螢幕，直接在螢幕上用**大框 + 箭頭 + 一句話**指路，並**預讀下一步**，讓使用者零割裂地完成任務。

**基本哲學**：先把事做對，再講原理；先降認知負擔，再追求精準度。

---

## 1. 背景與動機

- 線上課程 / AI 助教常見斷點：視窗切換、影片不直觀、遇到錯誤就中斷。
- 我們把教學**移到使用者的操作環境上**，以\*\*「做中學」\*\*為主流程。
- 初期接受視覺定位的**誤差**，以**大框選**與**簡短指令**降低負擔；之後再用 DOM/插件/二次 OCR 精修。

---

## 2. 產品目標（Objectives）與關鍵結果（KRs）

**O1：降低新手的學習割裂感**

- KR1：步驟一次通過率（Step Success Rate）≥ 80%
- KR2：步驟平均求助次數 ≤ 1.5

**O2：建立可擴充的任務內容系統**

- KR3：作者 30 分鐘可產出 10–15 步的可用流程
- KR4：課程腳本版本可回滾，失敗率 < 1%

**O3：打造最小遊戲化閉環**

- KR5：完成任務後次日回流 ≥ 35%
- KR6：MVP 內置 3 條任務線，平均完成率 ≥ 60%

---

## 3. 範圍（MVP 範圍 / 非目標）

### 3.1 MVP 範圍

- Electron 跨平台 App（macOS / Windows）
- 螢幕截圖 → Vision LLM 推理 → Overlay 大框 + 文案指引
- 任務狀態機（步驟前置檢查 / 成功條件 / 失敗分支）
- 初始主界面（深色、RPG 風格）：已知副本 + 自由探索（輸入框）
- 課程資料（title/description/images/steps）+ 預讀下一步（背景生成）
- 最小遊戲化（經驗值條、完成特效、任務獎勵彈窗）
- 基礎遙測（完成率、求助率、耗時、錯誤類型）

### 3.2 非目標（暫不做）

- 多人協作 / 社交（群組副本）
- 完整技能樹、地圖編輯器
- 進階美術（大量動畫、全套劇情系統）

---

## 4. 目標用戶與場景

**Persona A：零基礎新手**（19–28 歲，想快速入門）
**Persona B：轉職學習者**（有焦慮、需要閉環與激勵）
**Persona C：課程平台學員**（希望作業一步步完成）

**關鍵場景**：

- 首次把網站部署到 GitHub Pages（Web 基礎）
- 首次在 VS Code 建立並執行 React 專案（前端入門）
- 首次在 Unity 建立場景並執行（遊戲入門）

---

## 5. 使用者旅程（主線）

1. 打開 Nekumo → 主畫面（已知副本 + 自由探索）
2. 點選副本卡 → 任務介紹卷軸（NPC 開場、步驟預覽、預讀提示）
3. 點「進入副本」 → 啟動引導：截圖 → LLM → Overlay 大框 + 指令
4. 使用者操作 → 成功條件成立 → 立即顯示**下一步概要**（同時背景生成細節）
5. 完成全部步驟 → 任務完成動畫 + 獎勵彈窗 + 復盤卡

---

## 6. 視覺 / 藝術風格規格（落地版）

### 6.1 核心風格定位（採用）

- 氛圍：溫暖、乾淨、療癒；有故事感
- 2D 手繪感 + 軟萌插畫；線條簡潔、邊緣柔和
- 情緒：舒適、輕快、安心

### 6.2 色彩與光影

- 低飽和、柔和暖色；深色背景對比但不刺眼
- Soft shading，單一暖白光源
- 高光以輕微光暈，維持簡潔

### 6.3 線條與輪廓

- 線條色：深棕 / 深灰（非純黑），中細，圓角
- 邊緣微過渡、防鋸齒

### 6.4 紋理與細節

- 材質：乾淨、非金屬、無破損，偏軟（雲、布、果凍）
- 細節靠色階與小面積亮暗；背景低細節、低對比（可漸層 / 模糊）

### 6.5 主界面佈局（MVP）

- **上半部：已知副本（橫向滑動卡片）**
  - 卡片：柔和漸層 / 簡單插畫、捲軸感邊框
  - 元素：標題、描述（2 行）、封面、小故事開頭（hover）、「進入副本」按鈕

- **下半部：自由探索**
  - 左：貓咪 Nekumo（家教 NPC）
  - 右：詢問「你想學什麼？」＋輸入框

### 6.6 副本詳情（卷軸）

- 左：大幅插畫（40%）+ 左上 NPC 對話框、左下副本名色條
- 右：資訊卷軸（米色紙紋、四角捲曲）
  - 右上：任務標題、描述、難度 / 時間 / 獎勵
  - 右下：步驟預覽列表 + **AI 預讀提示**
  - 操作：返回（次） / 進入副本（主，亮色漸層、光暈）

- 動效：卷軸展開、按鈕呼吸、NPC 對話微浮動

---

## 7. 功能需求（Functional Requirements）

### 7.1 App Shell（Electron）

- 透明、always-on-top Overlay 視窗（可穿透 / 攔截切換）
- 主視窗（React/Vite 或原生）：主畫面、卷軸詳情、設定頁
- 熱鍵：`Cmd/Ctrl+Shift+O` 切換 Overlay 模式；`Esc` 暫時隱藏 Overlay
- 權限引導：macOS 螢幕錄製、輔助使用權限提示與跳轉

### 7.2 Capture & Context（截圖與上下文）

- `desktopCapturer` 主要螢幕（多螢幕可選）
- 節流：事件觸發 + 2 秒心跳；上傳前本地遮蔽敏感區塊（密碼/通知）
- 上下文：`current_app`、`window_title`、`last_step`、`locale`、`zoom_factor`

### 7.3 Vision 推理服務（LLM）

- 輸入：`{screenshot_base64, lessonId, currentStepId, currentStepContent, prohibited_actions[]}`
- 輸出（JSON）：
  - `task_state: in_progress|blocked|succeeded|wrong_context`
  - `next_step_text: string (<=20字)`
  - `coarse_region: {x,y,w,h}`（容忍誤差，寧大不小）
  - `confidence: 0..1`
  - `alt_paths: string[]`、`risks: string[]`

- 時延目標：≤ 1.5s（先畫佔位框，細化後收縮）

### 7.4 預讀下一步（Next-Step Prediction）

- 機制：
  1. 當前步驟開始時，**並行**向 LLM 請求 `next_step_hint`（僅概要）
  2. 當前步驟完成瞬間，UI 立即呈現**下一步概要卡**（角落小卡、灰階）
  3. 背景請求**下一步詳細定位**；完成後覆寫為彩色卡並推送 Overlay

- 失效策略：超過 3 分鐘未用到 → 丟棄預讀；步驟跳轉 → 清理快取
- 成本控制：只預讀 1 步；LLM 失敗回退至固定模板文案

### 7.5 Guide Engine（任務狀態機）

- 步驟定義：前置條件、指令文案、風險詞、成功條件、失敗處理、替代路徑
- 成功條件（任一成立）：`urlMatch / fileExists / processRunning / domTextIncludes / http200 / ocrIncludes`
- 事件：`STEP_START → STEP_HINT_READY → STEP_SUCCEED|STEP_BLOCKED → NEXT_STEP`

### 7.6 Overlay 層（指路 UI）

- 元件：大框（呼吸）、箭頭、聚焦遮罩、一步卡（≤20 字）、「我卡住了」微按鈕
- 模式：
  - 指路模式：`setIgnoreMouseEvents(true, { forward: true })`
  - 保護模式：攔截高風險點擊（`rm -rf`/付款/刪除）需二次確認

- 無障礙：高對比字型、鍵盤可操作（Tab/Enter）

### 7.7 課程內容（資料模型 / DSL）

```ts
export interface LessonStep {
  id: string
  order: number
  title: string // 一句話（Overlay 用）
  content: string // 詳解（LLM 用）
  images?: string[] // 參考圖
  risks?: string[] // 風險詞
  success?: string[] // e.g. ["urlIncludes:/settings", "ocrIncludes:Pages"]
}
export interface Lesson {
  id: string
  title: string
  description: string
  coverImage: string
  estimatedMinutes?: number
  difficulty?: 1 | 2 | 3 | 4 | 5
  rewards?: { xp: number; items?: string[] }
  steps: LessonStep[]
}
```

**JSON 範例（片段）**

```json
{
  "id": "github-pages",
  "title": "把網站掛上 GitHub Pages",
  "description": "從建立 repo 到成功開站",
  "coverImage": "/covers/gh-pages.webp",
  "rewards": { "xp": 120 },
  "steps": [
    {
      "id": "open_settings",
      "order": 1,
      "title": "打開右上角 Settings",
      "content": "在 repo 頁面右上角...",
      "success": ["urlIncludes:/settings", "ocrIncludes:Pages"]
    },
    { "id": "open_pages", "order": 2, "title": "左側點 Pages", "content": "在側邊欄找到 Pages..." }
  ]
}
```

### 7.8 求助系統（I’m Stuck）

- 入口：Overlay 角落微按鈕 / 快捷鍵
- 行為：將當前截圖 + 步驟上下文傳給 LLM → 回 2–3 個解法（含一鍵複製命令）
- 限制：高風險操作需二次確認 + Sandbox 演練選項

### 7.9 遊戲化（MVP）

- 經驗值條：每步 +XP；升級有文字特效
- 任務完成：粒子動畫 + 獎勵彈窗（XP/稱號）
- 世界觀：副本卡 = 地圖節點（第二階段擴充技能樹 / 每日挑戰）

### 7.10 設定與權限

- 首啟導覽：請求螢幕錄製權限（macOS）與解說
- 資料政策：本地遮蔽敏感區；預設不上傳完整截圖（只存 hash/事件）

---

## 8. 非功能性需求（NFRs）

- **效能**：截圖→首回饋 < 2s；Overlay ≥ 30 FPS
- **穩定**：推理失敗回退固定文案；網路斷線使用離線提示
- **相容**：macOS 12+/Windows 10+；多螢幕；HiDPI
- **安全**：高風險白名單；審計事件（不存全圖）
- **a11y**：字體≥14px、對比比≥4.5:1、鍵盤可用

---

## 9. 架構設計（高階）

**模組**：

1. App Shell（Electron）
2. Capture & Redactor（截圖 + 遮蔽）
3. Vision Service（雲端/本地）
4. Guide Engine（狀態機）
5. Overlay UI（前端）
6. Content Store（Lesson JSON/DSL）
7. Telemetry（匿名事件）

**事件流（簡述）**：

- `renderer:step:start` → `main:capture` → `vision:infer` → `overlay:render`
- `renderer:step:complete` → `engine:next:predict`（並行）→ `overlay:hint` → `vision:next:detail` → `overlay:update`

---

## 10. IPC / API 契約（TypeScript）

```ts
// Preload 暴露
export interface OverlayRegion {
  x: number
  y: number
  w: number
  h: number
}
export type OverlayMode = 'passthrough' | 'intercept'
export interface OverlayPayload extends OverlayRegion {
  text: string
}
export interface VisionInput {
  screenshot: string // base64 PNG
  lessonId: string
  currentStepId: string
  currentStepContent: string
  prohibited?: string[]
}
export interface VisionOutput {
  task_state: 'in_progress' | 'blocked' | 'succeeded' | 'wrong_context'
  next_step_text?: string
  coarse_region?: OverlayRegion
  confidence?: number
  alt_paths?: string[]
  risks?: string[]
}

declare global {
  interface Window {
    api: {
      captureScreenshot(): Promise<{ dataUrl: string; w: number; h: number }>
      updateOverlay(payload: OverlayPayload): Promise<void>
      setOverlayMode(mode: OverlayMode): Promise<void>
      inferVision(input: VisionInput): Promise<VisionOutput>
    }
  }
}
```

**IPC 渠道（命名）**

- `screenshot:capture`（handle）
- `overlay:update`（send）
- `overlay:mode`（send）
- `vision:infer`（handle）
- `engine:step:start|complete|blocked`（send）

---

## 11. Telemetry / 分析

- 事件：`lesson_start/complete`、`step_start/complete`、`assist_clicked`、`vision_timeout`、`prediction_used/overridden`
- 屬性：lessonId、stepId、耗時、是否使用預讀、是否誤點攔截
- 隱私：只發送匿名事件；截圖只做 hash / 模糊摘要，不上傳原圖（除非 Debug 模式 + 用戶授權）

---

## 12. 測試與驗收

**單元**：狀態機轉移、IPC Payload 驗證、遮蔽函式
**整合**：截圖→推理→Overlay 渲染
**端對端（E2E）**：模擬使用者走完「GitHub Pages 新手村」

**MVP 驗收條件**：

1. `pnpm i && pnpm dev` 可啟動：主畫面、已知副本卡、自由探索輸入
2. 進入副本→卷軸詳情→點開始：Overlay 出現大框與文案
3. 完成步驟後立刻顯示**下一步概要卡**；≤2s 內更新為詳細指引
4. 熱鍵可切換 Overlay 穿透/攔截；高風險操作會二次確認
5. 遙測能看到 `step_*` 與 `prediction_*` 事件

---

## 13. 發行與部署

- 打包：`electron-builder`（mac dmg / win nsis）
- 權限：首次啟動引導至 macOS「螢幕錄製」權限頁
- 自動更新：第二階段接入（S3/自架伺服）

---

## 14. 風險與對策（懷疑清單）

- **視覺定位誤差**：初期以**大框**為主；提供文字箭頭與替代文案；中後期接插件/DOM 精修
- **時延感**：先顯示預讀概要，背景細化；超時用固定模板文案
- **內容產能**：錄製→DSL 生成工具排期；先做 3 條高質量任務線
- **隱私**：本地遮蔽 + 遙測最小化；除錯時才上傳截圖（明示同意）
- **成本**：只預讀 1 步；壓縮截圖（品質 0.6）；非關鍵步驟用小模型

---

## 15. 時程與里程碑（90 天）

**W1–2**：App Shell、Overlay、截圖、主畫面與副本詳情
**W3–4**：Vision 接入、任務狀態機、第一條任務線（GitHub Pages）
**W5–6**：預讀下一步、求助系統、完成特效 + 獎勵
**W7–8**：第二條任務線（VS Code React）、遙測儀表板
**W9–10**：作者工具 Alpha（錄製→DSL 草稿）、內容治理
**W11–12**：Beta 測試、修正、打包與交付

---

## 16. 開放問題（需決策）

1. Vision 供應商與備援（Claude/GPT/Gemini/本地）與費率上限？
2. 截圖上傳的遮蔽政策（預設遮蔽清單 + 使用者自訂區域）？
3. 自由探索（自然語言 → 生成任務線）的 MVP 邊界？
4. 作者市場（第三方腳本上架與分潤）時程？

---

## 附錄 A：Vision Prompt 模板（草案）

```
SYSTEM: 你是沉浸式家教的畫面導航引擎。回覆嚴格 JSON，字段遵守 schema。
GOAL: 幫助使用者完成當前步驟，不做多於一步的動作建議。
CONSTRAINTS: 不要生成含刪除/付款/權限變更的指令；若畫面不對，回傳 wrong_context。

INPUTS:
- lessonId: {lessonId}
- currentStepId: {currentStepId}
- currentStepContent: {currentStepContent}
- screenshot
```
