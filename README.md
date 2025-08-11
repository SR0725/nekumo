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
