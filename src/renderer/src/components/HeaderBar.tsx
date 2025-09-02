import React from 'react'

type HeaderBarProps = {
  userName?: string | null
  editingName: string
  onEditingNameChange: (value: string) => void
  onSaveName: () => void
}

export default function HeaderBar(props: HeaderBarProps): React.JSX.Element {
  const { userName, editingName, onEditingNameChange, onSaveName } = props
  return (
    <div className="relative z-10 max-w-6xl mx-auto px-6 pt-6 flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-stone-300">{userName ? `嗨，${userName}` : '載入中…'}</span>
        <input
          className="bg-stone-800/70 border border-stone-700 rounded px-3 py-1 text-xs text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-300/40"
          value={editingName}
          onChange={(e) => onEditingNameChange(e.target.value)}
          placeholder="輸入新名稱"
        />
        <button
          onClick={onSaveName}
          className="px-3 py-1 rounded text-xs bg-amber-400/90 text-amber-900 hover:bg-amber-300 transition-colors"
        >
          儲存
        </button>
      </div>
    </div>
  )
}
