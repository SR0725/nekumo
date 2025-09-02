import React, { useMemo } from 'react'
import type { Course } from '@shared/types'
import Reel from './Reel'

type CourseCarouselProps = {
  onSelect: (course: Course) => void
}

export default function CourseCarousel(props: CourseCarouselProps): React.JSX.Element {
  const { onSelect } = props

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
          { id: 'install', title: '開啟 Terminal', content: '開啟 Terminal ' },
          { id: 'create', title: '建立專案', content: '使用 Vite 建立 React 專案。' },
          { id: 'run', title: '啟動伺服器', content: '啟動開發伺服器並預覽。' }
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

  return (
    <div className="pt-6">
      <div className="mt-4 overflow-x-auto hide-scrollbar">
        <div className="flex gap-4 md:gap-6 py-2 px-6 ">
          {courses.map((c) => (
            <Reel
              key={c.title}
              className="group w-[260px] md:w-[280px] shrink-0 cursor-pointer"
              onClick={() => onSelect(c)}
            >
              <div className="h-24 md:h-28 rounded-lg overflow-hidden bg-white/60">
                <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
              </div>
              <div className="mt-3">
                <div className="text-sm font-extrabold text-amber-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]">
                  {c.title}
                </div>
                <div className="text-[11px] text-stone-700/90 line-clamp-2 mt-1">
                  {c.description}
                </div>
              </div>
              <div className="mt-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-300 to-rose-300 text-amber-900 font-semibold shadow hover:brightness-[1.03]">
                  進入課程
                </button>
              </div>
            </Reel>
          ))}
        </div>
      </div>
    </div>
  )
}
