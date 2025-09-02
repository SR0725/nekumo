/// <reference types="vite/client" />

import type { ElectronAPI } from '@electron-toolkit/preload'
import type { User, CurrentCourse, Course } from '@shared/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      setOverlayIgnoreMouse: (ignore: boolean) => void
      toggleClickThrough: () => void
      // user
      getUser: () => Promise<User>
      setUserName: (name: string) => Promise<User>
      onUserUpdated: (callback: (user: User) => void) => () => void
      // course
      getCurrentCourse: () => Promise<CurrentCourse | null>
      setCurrentCourse: (course: Course) => Promise<CurrentCourse>
      updateCourseProgress: (progress: number) => Promise<CurrentCourse | null>
      appendCourseMemory: (mem: string) => Promise<CurrentCourse | null>
      setCourseStatus: (status: '進行中' | '已完成' | '尚未開始') => Promise<CurrentCourse | null>
      onCourseUpdated: (callback: (snapshot: CurrentCourse | null) => void) => () => void
      // overlay ui
      getOverlayUI: () => Promise<{
        chatText: string | null
        tooltips: unknown[] | null
        debugText: string
      }>
      onOverlayUpdated: (
        callback: (ui: {
          chatText: string | null
          tooltips: unknown[] | null
          debugText: string
        }) => void
      ) => () => void
      aiNextStep: () => void
    }
  }
}
