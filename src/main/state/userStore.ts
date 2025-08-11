import { app } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { EventEmitter } from 'events'
import type { User } from '../../shared/types'

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K]
}

const DEFAULT_USER: User = {
  email: '',
  name: '使用者',
  token: undefined
}

class UserStore {
  private currentUser: User
  private readonly userFilePath: string
  private readonly emitter = new EventEmitter()

  constructor() {
    const userDir = app.getPath('userData')
    const storeDir = join(userDir, 'store')
    const filePath = join(storeDir, 'user.json')
    if (!existsSync(storeDir)) {
      mkdirSync(storeDir, { recursive: true })
    }
    this.userFilePath = filePath
    this.currentUser = this.loadFromDisk()
  }

  onDidChange(listener: (user: User) => void): () => void {
    this.emitter.on('change', listener)
    return () => this.emitter.off('change', listener)
  }

  private loadFromDisk(): User {
    try {
      if (!existsSync(this.userFilePath)) {
        this.persist(DEFAULT_USER)
        return { ...DEFAULT_USER }
      }
      const raw = readFileSync(this.userFilePath, 'utf-8')
      const parsed = JSON.parse(raw) as Partial<User>
      return { ...DEFAULT_USER, ...parsed }
    } catch {
      return { ...DEFAULT_USER }
    }
  }

  private persist(user: User): void {
    try {
      writeFileSync(this.userFilePath, JSON.stringify(user, null, 2), 'utf-8')
    } catch {
      // swallow write errors for now
    }
  }

  getUser(): User {
    return { ...this.currentUser }
  }

  setUser(partial: DeepPartial<User>): User {
    this.currentUser = { ...this.currentUser, ...partial }
    this.persist(this.currentUser)
    const snapshot = this.getUser()
    this.emitter.emit('change', snapshot)
    return snapshot
  }

  setName(name: string): User {
    return this.setUser({ name })
  }
}

export const userStore = new UserStore()
