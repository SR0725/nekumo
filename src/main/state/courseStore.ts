import { BrowserWindow } from 'electron'
import { EventEmitter } from 'events'
import type { Course, CurrentCourse, CourseStatus } from '../../shared/types'

class CourseStore {
  private current: CurrentCourse | null = null
  private readonly emitter = new EventEmitter()

  onDidChange(listener: (snapshot: CurrentCourse | null) => void): () => void {
    this.emitter.on('change', listener)
    return () => this.emitter.off('change', listener)
  }

  getSnapshot(): CurrentCourse | null {
    return this.current ? { ...this.current, memory: [...this.current.memory] } : null
  }

  setCurrentCourse(course: Course): CurrentCourse {
    this.current = {
      course,
      progress: 0,
      memory: [],
      status: '進行中'
    }
    this.broadcast()
    return this.getSnapshot() as CurrentCourse
  }

  updateProgress(progress: number): CurrentCourse | null {
    if (!this.current) return null
    const clamped = Math.max(0, Math.min(progress, this.current.course.steps.length))
    this.current.progress = clamped
    if (clamped >= this.current.course.steps.length) {
      this.current.status = '已完成'
    } else if (clamped === 0) {
      this.current.status = '尚未開始'
    } else {
      this.current.status = '進行中'
    }
    this.broadcast()
    return this.getSnapshot()
  }

  appendMemory(mem: string): CurrentCourse | null {
    if (!this.current) return null
    this.current.memory.push(mem)
    this.broadcast()
    return this.getSnapshot()
  }

  setStatus(status: CourseStatus): CurrentCourse | null {
    if (!this.current) return null
    this.current.status = status
    this.broadcast()
    return this.getSnapshot()
  }

  clear(): void {
    this.current = null
    this.broadcast()
  }

  private broadcast(): void {
    const snapshot = this.getSnapshot()
    for (const win of BrowserWindow.getAllWindows()) {
      win.webContents.send('course:updated', snapshot)
    }
    this.emitter.emit('change', snapshot)
  }
}

export const courseStore = new CourseStore()


