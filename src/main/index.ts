import { app, shell, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { userStore } from './state/userStore'
import { courseStore } from './state/courseStore'
import { overlayStore } from './state/overlayStore'
import { AiOrchestrator } from './services/aiOrchestrator'

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

let overlayWindow: BrowserWindow | null = null

function createOverlayWindow(): void {
  if (overlayWindow) return
  const primary = screen.getPrimaryDisplay().bounds
  overlayWindow = new BrowserWindow({
    width: primary.width,
    height: primary.height,
    x: primary.x,
    y: primary.y,
    frame: false,
    transparent: true,
    resizable: false,
    hasShadow: false,
    fullscreenable: false,
    focusable: false,
    movable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // macOS: 讓視窗顯示於所有空間與全螢幕上方
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  overlayWindow.setAlwaysOnTop(true, 'screen-saver')

  // 點擊穿透（保留 forward 以允許互動元素透過 API 切換）
  overlayWindow.setIgnoreMouseEvents(true, { forward: true })

  overlayWindow.on('closed', () => {
    overlayWindow = null
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    const base = process.env['ELECTRON_RENDERER_URL']
    const url = base.endsWith('/') ? `${base}overlay.html` : `${base}/overlay.html`
    overlayWindow.loadURL(url)
  } else {
    overlayWindow.loadFile(join(__dirname, '../renderer/overlay.html'))
  }

  overlayWindow.once('ready-to-show', () => {
    overlayWindow?.showInactive() // 不搶焦點顯示
  })

  // 顯示器變更時自動覆蓋主顯示器
  screen.on('display-metrics-changed', () => {
    if (!overlayWindow) return
    const b = screen.getPrimaryDisplay().bounds
    overlayWindow.setBounds({ x: b.x, y: b.y, width: b.width, height: b.height })
  })
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()
  createOverlayWindow()

  // user ipc
  ipcMain.handle('user:get', () => {
    return userStore.getUser()
  })
  ipcMain.handle('user:setName', (_evt, name: string) => {
    const updated = userStore.setName(name)
    // broadcast to all windows including overlay
    for (const win of BrowserWindow.getAllWindows()) {
      win.webContents.send('user:updated', updated)
    }
    return updated
  })

  // course ipc
  ipcMain.handle('course:getCurrent', () => {
    return courseStore.getSnapshot()
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ipcMain.handle('course:setCurrent', (_evt, course: any) => {
    return courseStore.setCurrentCourse(course)
  })
  ipcMain.handle('course:updateProgress', (_evt, progress: number) => {
    return courseStore.updateProgress(progress)
  })
  ipcMain.handle('course:appendMemory', (_evt, mem: string) => {
    return courseStore.appendMemory(mem)
  })
  ipcMain.handle('course:setStatus', (_evt, status: '進行中' | '已完成' | '尚未開始') => {
    return courseStore.setStatus(status)
  })

  // overlay ui ipc
  ipcMain.handle('overlay:getUI', () => {
    return overlayStore.getSnapshot()
  })

  ipcMain.on('overlay:set-ignore-mouse-events', (_evt, ignore: boolean) => {
    if (overlayWindow) {
      overlayWindow.setIgnoreMouseEvents(ignore, { forward: true })
      overlayWindow.setFocusable(!ignore)
    }
  })

  ipcMain.on('overlay:toggle-click-through', () => {
    if (!overlayWindow) return
    const isCurrentlyFocusable = overlayWindow.isFocusable()
    // 切換 focusable 與忽略滑鼠
    overlayWindow.setFocusable(!isCurrentlyFocusable)
    overlayWindow.setIgnoreMouseEvents(isCurrentlyFocusable, { forward: true })
  })

  // 綁定 IPC 觸發 AI 思考流程（由 overlay 的按鈕呼叫）
  const orchestrator = new AiOrchestrator()
  ipcMain.on('ai:run', () => {
    console.log('ai:run')
    orchestrator.runWithStreaming(overlayWindow as BrowserWindow)
  })

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// 改為 IPC 觸發，無需處理全域快捷鍵註銷

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
