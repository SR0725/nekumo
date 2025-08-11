import React, { useEffect, useMemo, useState } from 'react'
import type { User, Course } from '@shared/types'
import CourseList from './components/CourseList'

function App(): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null)
  const [editingName, setEditingName] = useState('')
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    let unsubscribe: (() => void) | undefined
    ;(async () => {
      const u = await window.api.getUser()
      setUser(u)
      setEditingName(u.name || '')
      unsubscribe = window.api.onUserUpdated((nu) => setUser(nu))
    })()
    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const onSaveName = async (): Promise<void> => {
    await window.api.setUserName(editingName.trim())
  }

  // mock courses
  const courses = useMemo<Course[]>(
    () => [
      {
        title: 'GitHub Pages：部署靜態網站',
        description: '從零到一，把你的網站發佈到 GitHub Pages。',
        image: 'https://picsum.photos/seed/ghp/640/360',
        steps: [
          { id: 'intro', title: '介紹', content: '了解 GitHub Pages 的基本概念。' },
          { id: 'create-repo', title: '建立 Repo', content: '建立一個新的 GitHub 倉庫。' },
          { id: 'enable-pages', title: '啟用 Pages', content: '在 Settings 中啟用 Pages 功能。' }
        ]
      },
      {
        title: 'React 新手村：建立第一個專案',
        description: '用 Vite 建立 React + TS 專案並啟動開發伺服器。',
        image: 'https://picsum.photos/seed/react/640/360',
        steps: [
          { id: 'install', title: '安裝', content: '安裝 Node.js 與 npm。' },
          { id: 'create', title: '建立專案', content: '使用 Vite 建立 React 專案。' },
          { id: 'run', title: '啟動', content: '啟動開發伺服器並預覽。' }
        ]
      },
      {
        title: 'VS Code 基礎：提升效率小技巧',
        description: '善用快捷鍵、指令面板與延伸模組。',
        image: 'https://picsum.photos/seed/vscode/640/360',
        steps: [
          { id: 'shortcuts', title: '快捷鍵', content: '常用快捷鍵速記。' },
          { id: 'command', title: '指令面板', content: '用 Command Palette 執行動作。' },
          { id: 'extensions', title: '延伸模組', content: '安裝幾個常用的擴充功能。' }
        ]
      }
    ],
    []
  )

  const openPreview = (course: Course): void => {
    setSelectedCourse(course)
    setPreviewOpen(true)
  }

  const startCourse = async (): Promise<void> => {
    if (!selectedCourse) return
    await window.api.setCurrentCourse(selectedCourse)
    setPreviewOpen(false)
  }
  const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  return (
    <div className="flex flex-col items-center justify-center min-h-screen pb-20">
      <div className="text-sm font-semibold text-gray-400 mb-2.5">Powered by electron-vite</div>
      <div className="text-3xl font-bold text-center mx-2.5 py-4">
        Build an Electron app with{' '}
        <span className="bg-gradient-to-r from-[#087ea4] to-[#7c93ee] bg-clip-text text-transparent font-bold">
          React
        </span>
        &nbsp;and{' '}
        <span className="bg-gradient-to-r from-[#3178c6] to-[#f0dc4e] bg-clip-text text-transparent font-bold">
          TypeScript
        </span>
      </div>
      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="text-gray-300">
          目前使用者：<span className="font-semibold">{user?.name ?? '...'}</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            className="bg-gray-800 border border-gray-700 rounded px-3 py-1 text-sm text-gray-100"
            value={editingName}
            onChange={(e) => setEditingName(e.target.value)}
            placeholder="輸入新名稱"
          />
          <button
            onClick={onSaveName}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-sm"
          >
            儲存名稱
          </button>
        </div>
      </div>
      <p className="text-base font-semibold text-gray-400 my-4">
        Please try pressing{' '}
        <code className="font-semibold px-1.5 py-1 rounded-sm bg-gray-800 font-mono text-sm">
          F12
        </code>{' '}
        to open the devTool
      </p>
      <div className="flex flex-wrap justify-start pt-8 -m-1.5">
        <div className="p-1.5">
          <a
            href="https://electron-vite.org/"
            target="_blank"
            rel="noreferrer"
            className="inline-block px-5 py-2 text-sm font-semibold text-gray-300 bg-transparent border border-gray-600 rounded-full hover:border-gray-400 hover:text-gray-100 hover:bg-gray-800 transition-all"
          >
            Documentation
          </a>
        </div>
        <div className="p-1.5">
          <a
            target="_blank"
            rel="noreferrer"
            onClick={ipcHandle}
            className="inline-block px-5 py-2 text-sm font-semibold text-gray-300 bg-transparent border border-gray-600 rounded-full hover:border-gray-400 hover:text-gray-100 hover:bg-gray-800 transition-all cursor-pointer"
          >
            Send IPC
          </a>
        </div>
      </div>
      <CourseList courses={courses} onSelect={openPreview} />

      {/* Preview modal */}
      {previewOpen && selectedCourse && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl w-[90vw] max-w-3xl overflow-hidden">
            <div className="h-56 bg-gray-800">
              <img
                src={selectedCourse.image}
                alt={selectedCourse.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="text-2xl font-bold">{selectedCourse.title}</div>
              <div className="text-gray-400 mt-2">{selectedCourse.description}</div>
              <div className="mt-4">
                <div className="text-sm text-gray-400 mb-2">課程大綱</div>
                <ol className="list-decimal list-inside space-y-1 text-gray-200">
                  {selectedCourse.steps.map((s, idx) => (
                    <li key={s.id} className="flex items-start gap-2">
                      <span className="text-gray-400">{idx + 1}.</span>
                      <span className="font-medium">{s.title ?? s.id}</span>
                      <span className="text-gray-400">— {s.content}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600"
                  onClick={() => setPreviewOpen(false)}
                >
                  取消
                </button>
                <button
                  className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500"
                  onClick={startCourse}
                >
                  開始課程
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
