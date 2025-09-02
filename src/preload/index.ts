import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { User, CurrentCourse, Course } from '../shared/types'

// Custom APIs for renderer
const api = {
  setOverlayIgnoreMouse: (ignore: boolean): void => {
    ipcRenderer.send('overlay:set-ignore-mouse-events', ignore)
  },
  toggleClickThrough: (): void => {
    ipcRenderer.send('overlay:toggle-click-through')
  },
  // user
  getUser: (): Promise<User> => ipcRenderer.invoke('user:get'),
  setUserName: (name: string): Promise<User> => ipcRenderer.invoke('user:setName', name),
  onUserUpdated: (callback: (user: User) => void): (() => void) => {
    const handler = (_evt: unknown, payload: User): void => callback(payload)
    ipcRenderer.on('user:updated', handler)
    return () => ipcRenderer.removeListener('user:updated', handler)
  },
  // course
  getCurrentCourse: (): Promise<CurrentCourse | null> => ipcRenderer.invoke('course:getCurrent'),
  setCurrentCourse: (course: Course): Promise<CurrentCourse> =>
    ipcRenderer.invoke('course:setCurrent', course),
  updateCourseProgress: (progress: number): Promise<CurrentCourse | null> =>
    ipcRenderer.invoke('course:updateProgress', progress),
  appendCourseMemory: (mem: string): Promise<CurrentCourse | null> =>
    ipcRenderer.invoke('course:appendMemory', mem),
  setCourseStatus: (status: '進行中' | '已完成' | '尚未開始'): Promise<CurrentCourse | null> =>
    ipcRenderer.invoke('course:setStatus', status),
  onCourseUpdated: (callback: (snapshot: CurrentCourse | null) => void): (() => void) => {
    const handler = (_evt: unknown, payload: CurrentCourse | null): void => callback(payload)
    ipcRenderer.on('course:updated', handler)
    return () => ipcRenderer.removeListener('course:updated', handler)
  },
  // overlay ui
  getOverlayUI: (): Promise<{
    chatText: string | null
    tooltips: unknown[] | null
    debugText: string
  }> => ipcRenderer.invoke('overlay:getUI'),
  onOverlayUpdated: (
    callback: (ui: {
      chatText: string | null
      tooltips: unknown[] | null
      debugText: string
    }) => void
  ): (() => void) => {
    const handler = (
      _evt: unknown,
      ui: { chatText: string | null; tooltips: unknown[] | null; debugText: string }
    ): void => callback(ui)
    ipcRenderer.on('overlay:updated', handler)
    return () => ipcRenderer.removeListener('overlay:updated', handler)
  },
  // ai trigger
  aiNextStep: (): void => {
    ipcRenderer.send('ai:run')
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
