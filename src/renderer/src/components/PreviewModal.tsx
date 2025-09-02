import React from 'react'
import type { Course } from '@shared/types'
import Reel from './Reel'

type PreviewModalProps = {
  course: Course
  onClose: () => void
  onStart: () => void
}

export default function PreviewModal(props: PreviewModalProps): React.JSX.Element {
  const { course, onClose, onStart } = props
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-stone-950/70 border border-stone-700 rounded-3xl w-[94vw] max-w-5xl shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-5">
          <div className="relative md:col-span-2 h-56 md:h-full bg-stone-800/60">
            <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
            <div className="absolute top-4 left-4 max-w-[80%] bg-white/90 text-stone-700 text-sm md:text-base px-3 py-2 rounded-xl shadow border border-amber-200/80 animate-float">
              準備好了嗎？一起展開「{course.title}」的冒險吧！
            </div>
            <div className="absolute bottom-4 left-0">
              <div className="px-4 py-2 bg-amber-200/95 text-amber-900 font-extrabold rounded-r-full shadow">
                {course.title}
              </div>
            </div>
          </div>

          <div className="relative md:col-span-3 flex items-stretch md:py-6 overflow-hidden h-[600px]">
            <Reel className="relative w-auto max-w-full mx-auto animate-reel-open overflow-hidden h-[750px] -translate-y-[75px]">
              <div className="p-4 md:p-6 overflow-y-auto">
                <div>
                  <div className="text-2xl md:text-3xl font-black text-amber-900">
                    任務：{course.title}
                  </div>
                  <div className="text-stone-700 mt-2">
                    {course.description ?? '這張捲軸將一步步引導你完成任務。'}
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-amber-900/90">
                    <span className="px-2 py-1 rounded-lg bg-amber-200/70 text-xs">
                      步驟 {course.steps.length}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-amber-200/70 text-xs">
                      ⏱️ 預估 {Math.max(5, course.steps.length * 6)} 分
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-amber-200/70 text-xs">
                      🎁 完成徽章
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-sm text-stone-600 mb-2">步驟預覽</div>
                  <ol className="space-y-2">
                    {course.steps.map((s, idx) => (
                      <li key={s.id} className="flex items-start gap-3">
                        <div className="mt-1 text-amber-900/90">{idx + 1}.</div>
                        <div>
                          <div className="font-semibold text-stone-800">{s.title ?? s.id}</div>
                          <div className="text-stone-600 text-sm">{s.content}</div>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-5 text-xs text-stone-600 italic">
                    AI 預讀提示：下一步可能需要的方向將在任務進行中提供。
                  </div>
                </div>

                <div className="mt-auto pt-6 flex justify-end gap-3">
                  <button
                    className="px-4 py-2 rounded-xl border border-stone-400/60 text-stone-700 bg-white/50 hover:bg-white/70"
                    onClick={onClose}
                  >
                    返回
                  </button>
                  <button
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-rose-300 text-amber-900 font-semibold shadow-md hover:brightness-[1.05] animate-breath"
                    onClick={onStart}
                  >
                    進入副本
                  </button>
                </div>
              </div>
            </Reel>
          </div>
        </div>
      </div>
    </div>
  )
}
