# deep-learning

Redia Coach：Electron + React + TypeScript，含一個整合於同一個 Vite 服務器的 Overlay（多頁面）。

## 架構總覽

- 主應用（Electron）
  - 三進程：`main`（應用生命週期、視窗管理）、`preload`（安全橋接）、`renderer`（React UI）
  - 路徑別名：`@renderer` → `src/renderer/src`
- Overlay（整合於 renderer 的第二頁面）
  - 多頁入口：`src/renderer/index.html`（主 UI）、`src/renderer/overlay.html`（Overlay）
  - 技術：Vite + React + Tailwind（共用同一組設定與依賴）
  - 由主行程建立透明且 AlwaysOnTop 的視窗載入

## 主要路徑

- `src/main/index.ts`：建立主視窗與 overlay 視窗、處理 IPC
- `src/preload/index.ts`：暴露 `window.api` 供 renderer/overlay 呼叫
- `src/renderer/`：主應用 React 程式
- `src/renderer/overlay.html`：Overlay HTML 入口
- `src/renderer/src/overlay/`：Overlay React 程式（`main.tsx`、`overlayApp.tsx`）

## AI 教學引擎（F2 觸發）

最小可用流程：按下 F2 → 截圖與網格疊加 → 串流至 OpenAI（gpt-5-mini）→ 部分 JSON 解析 → Overlay 即時顯示。

### 前置設定

- 需要設定環境變數：
  ```bash
  export OPENAI_API_KEY=你的key
  ```
- macOS 第一次截圖會要求「螢幕錄製」權限，請在系統偏好設定中允許。

### 快速開始

```bash
npm run dev
# 應用啟動後，按 F2 觸發 AI 思考（部分鍵盤需 Fn+F2）
```

### 串流輸出與呈現規則

- 模型輸出遵循固定結構（以 zod/Structured Outputs 約束）：
  ```ts
  type AiDecision = {
    noAction: boolean
    chatText: string | null
    tooltips:
      | (
          | { type: 'text'; text: string; x: number; y: number; fontSize?: number; color?: string }
          | {
              type: 'mark'
              x: number
              y: number
              width: number
              height: number
              color?: string
              displayText?: string
              textFontSize?: number
              textColor?: string
            }
        )[]
      | null
    newMemory: string | null
    currentStep: string | null
  }
  ```
- Partial JSON：串流過程中以 `partial-json` 解析增量，overlay 會即時更新。
- 規則：
  - `tooltips` 若輸出陣列，視為「整體替換」舊提示；若輸出 `null`，則不改動現有提示。
  - `chatText` 同理：字串覆蓋、`null` 不改動。
  - `newMemory` 若有字串，會即時追加到 `courseStore` 記憶。
  - `noAction=true` 表示此輪不建議動作。
- Overlay 呈現：
  - 右上角：`chatText`
  - 全畫面：`tooltips`（`text` 文字、`mark` 框線 + 文字）
  - 左下角：debug 小字顯示串流的 JSON 原文

### 截圖與網格（供 LLM 定位）

- 以 `screenshot-desktop` 擷取主螢幕 PNG。
- 以 `sharp` 疊加 100px 間距網格與座標文字（x 右、y 下）。
- 該網格只供模型判讀，不直接顯示於 overlay。

### 主要程式碼

- `src/main/services/aiOrchestrator.ts`：主協調器（截圖→疊網格→LLM 串流→partial-json→IPC 廣播）。
- `src/main/ai/engine.ts`：OpenAI Responses API 串流（`zodTextFormat` 結構化輸出）。
- `src/main/ai/schema.ts`：`AiDecision`/`AiTooltip` 的 zod 與 JSON Schema。
- `src/main/ai/prompt.ts`：系統提示詞與使用者訊息模板（字串）。
- `src/main/utils/capture.ts`：螢幕截圖。
- `src/main/utils/imageGrid.ts`：網格疊加。
- `src/shared/types.ts`：共用型別（含 `AiDecision`/`AiTooltip`）。
- `src/preload/index.ts`：IPC 事件橋接（`ai:partial/ai:final/ai:error` 訂閱）。
- `src/renderer/src/overlay/overlayApp.tsx`：解析增量並繪製 UI。

### 模型與安全

- 預設模型：`gpt-5-mini`（如不可用可改 `engine.ts` 內建構子為 `gpt-4o-mini`）。
- 高風險操作：prompt 中要求模型避免直接引導刪除/付款/權限變更；必要時提供替代路徑或二次確認文案。

## 安裝

```bash
npm install
```

## 開發

啟動（單一 Vite 服務器，同時服務主 UI 與 Overlay）：

```bash
npm run dev
```

- 單一 electron-vite dev 服務器（不再有獨立 overlay dev server）
- 主行程在開發模式載入 `ELECTRON_RENDERER_URL/overlay.html` 作為 overlay

## 產出與打包

建置（單一流程，同時輸出主 UI 與 overlay 頁面）：

```bash
npm run build
```

- 產出：`out/`（Electron 主應用與 renderer 靜態資源，包含 `overlay.html`）
- 生產模式下主行程載入 `out/renderer/overlay.html`（打包後對應為 `__dirname/../renderer/overlay.html`）

平台打包：

```bash
npm run build:win
npm run build:mac
npm run build:linux
```

（無需獨立 overlay 打包產物，所有資源由 electron-vite 輸出並由 electron-builder 打包。）

## Overlay 視窗行為

- 透明、無框架（`frame: false`），不搶焦點顯示
- AlwaysOnTop，顯示於所有工作空間與全螢幕應用之上：
  - `setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })`
  - `setAlwaysOnTop(true, 'screen-saver')`
- 覆蓋主顯示器全域大小，且不可移動/不可調整大小
- 透明區域「點擊穿透」，互動元素可正常點擊：
  - `setIgnoreMouseEvents(true, { forward: true })`
  - 容器使用 `pointer-events: none`，互動元素使用 `pointer-events: auto`

## 注意事項

- macOS：使用可見於全螢幕/所有桌面的設定以確保 overlay 始終可見
- 多螢幕：目前覆蓋主顯示器，可依需求改為為每台顯示器建立 overlay 視窗
- 安全性：預設 `focusable: false`；互動時再暫時切換以接收事件

## 常用指令

- `npm run dev`：啟動單一開發伺服器（同時服務主 UI 與 Overlay）
- `npm run build`：建置主應用 + overlay
- `npm run build:win|mac|linux`：對應平台打包
- `npm run lint`：ESLint 檢查
- `npm run format`：Prettier 格式化

## IPC 與前端整合（擴充 User）

預載暴露 API（`src/preload/index.ts`）：

```ts
window.api.setOverlayIgnoreMouse(ignore: boolean): void
window.api.toggleClickThrough(): void
// user
window.api.getUser(): Promise<User>
window.api.setUserName(name: string): Promise<User>
window.api.onUserUpdated(cb: (user: User) => void): () => void
```

在 overlay React 端的概念：

- 容器採 `pointer-events: none` 讓透明區域穿透
- 互動元素（按鈕、控件）於 `mouseenter` 呼叫 `setOverlayIgnoreMouse(false)`、`mouseleave` 呼叫 `true`
- 需要暫時聚焦時可透過 `toggleClickThrough()` 切換

## 使用者資料架構（User）

- 單一真相來源（SSOT）：`main` 行程使用檔案（`userData/store/user.json`）持久化 `email`、`name`、`token`
- 即時同步：`renderer` 與 `overlay` 透過 IPC 取得/更新，`main` 廣播 `user:updated`

型別（`src/shared/types.ts`）：

```ts
export type User = { email: string; name: string; token?: string }
```

IPC 事件：

- `user:get`（invoke）：取得目前使用者
- `user:setName`（invoke）：更新名稱並持久化
- `user:updated`（send）：廣播最新 User 給所有視窗

前端示例：

- 主畫面（`renderer/index.html` → `App.tsx`）顯示目前使用者名稱，支援修改名稱（Demo）
- Overlay（`overlay.html` → `overlayApp.tsx`）顯示問候語 `Hi, {name}`

## 套件

- OpenAI：`openai`
- 結構化輸出/驗證：`zod`
- 圖像處理：`sharp`
- 螢幕截圖：`screenshot-desktop`
- Partial JSON 解析：`partial-json`
