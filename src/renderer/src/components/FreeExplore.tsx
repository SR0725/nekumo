import React from 'react'

type FreeExploreProps = {
  value: string
  onChange: (v: string) => void
  onStart: () => void
}

export default function FreeExplore(props: FreeExploreProps): React.JSX.Element {
  const { value, onChange, onStart } = props
  return (
    <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center px-6">
      <div className="flex justify-center md:justify-start">
        <div className="relative">
          <div className="absolute -inset-4 bg-amber-200/10 rounded-full blur-xl" />
          <svg
            className="relative h-40 w-40 animate-float"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="catBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#f9c77d" />
              </linearGradient>
            </defs>
            <circle
              cx="100"
              cy="110"
              r="60"
              fill="url(#catBody)"
              stroke="#7c4a17"
              strokeWidth="2"
            />
            <path d="M55 70 L80 40 L95 75" fill="#fcd79a" stroke="#7c4a17" strokeWidth="2" />
            <path d="M145 70 L120 40 L105 75" fill="#fcd79a" stroke="#7c4a17" strokeWidth="2" />
            <circle cx="80" cy="105" r="6" fill="#4b2e12" />
            <circle cx="120" cy="105" r="6" fill="#4b2e12" />
            <path
              d="M85 130 Q100 140 115 130"
              stroke="#7c4a17"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="100" cy="118" r="3" fill="#7c4a17" />
          </svg>
        </div>
      </div>

      <div>
        <div className="text-2xl font-black text-amber-100/90">你想學什麼？</div>
        <div className="text-sm text-stone-300/90 mt-2">
          輸入任何主題，讓我們替你規劃一張專屬捲軸
        </div>
        <div className="mt-4 flex gap-3">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="例如：React 路由、Git 分支、SQL JOIN..."
            className="flex-1 bg-white/90 text-stone-700 placeholder-stone-400 border border-amber-200/70 rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-amber-200/60"
          />
          <button
            onClick={onStart}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-300 to-rose-300 text-amber-900 font-semibold shadow-md animate-breath"
          >
            開始探索
          </button>
        </div>
      </div>
    </div>
  )
}
