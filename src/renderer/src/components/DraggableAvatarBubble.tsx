import React, { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar'
import DialogueBubble, {
  type DialogueBubbleProps,
  type UserInteractionData
} from './DialogueBubble'
import type { EyesOptions } from './Eyes'

type DragPosition = {
  x: number
  y: number
}

/**
 * 可拖拽的頭像對話泡泡組件
 *
 * 這是一個結合了 Avatar 和 DialogueBubble 的複合組件，支援拖拽功能和多種互動模式。
 * 適用於 Redia Coach 的覆蓋層系統，提供 AI 導師的視覺化互動介面。
 *
 * ## 主要功能
 *
 * ### 1. 拖拽功能
 * - 支援自由拖拽移動位置
 * - 預設定位在視窗左下角
 * - 可設定初始位置或使用相對定位
 * - 自動處理覆蓋層鼠標事件
 *
 * ### 2. 對話互動模式
 *
 * #### 一般對話模式
 * ```tsx
 * <DraggableAvatarBubble
 *   chatText="歡迎使用 Redia Coach！"
 *   onAdvance={(data) => console.log('繼續下一步', data)} // data 為空物件 {}
 *   avatarWidth={80}
 *   avatarHeight={80}
 * />
 * ```
 *
 * #### 選擇題模式
 * ```tsx
 * <DraggableAvatarBubble
 *   chatText="請選擇你想學習的內容："
 *   options={["React 基礎", "TypeScript", "Node.js"]}
 *   onAdvance={(data) => console.log('選擇結果:', data.selectedOption)}
 *   avatarWidth={80}
 *   avatarHeight={80}
 * />
 * ```
 *
 * #### 輸入框模式
 * ```tsx
 * <DraggableAvatarBubble
 *   chatText="請輸入您的專案名稱："
 *   placeholder="例如：my-react-app"
 *   onAdvance={(data) => console.log('用戶輸入:', data.inputValue)}
 *   avatarWidth={80}
 *   avatarHeight={80}
 * />
 * ```
 *
 * ### 3. 覆蓋層整合
 * - 自動處理 pointer-events 以支援點擊穿透
 * - 滑鼠進入/離開時切換覆蓋層鼠標忽略狀態
 * - 拖拽時臨時禁用鼠標忽略以確保正常拖拽
 *
 * ## UserInteractionData 結構
 * ```tsx
 * type UserInteractionData = {
 *   selectedOption?: string  // 選中的選項文字
 *   inputValue?: string      // 輸入框的值
 * }
 * ```
 *
 * ## 注意事項
 * - `onAdvance` 在不同模式下會傳入不同的資料結構
 * - 選擇框和輸入框模式下，點擊泡泡本身不會觸發 `onAdvance`
 * - 拖拽功能需要 window.api.setOverlayIgnoreMouse 支援
 * - 組件設計為在 Electron 覆蓋層視窗中使用
 */
export type DraggableAvatarBubbleProps = {
  chatText: string
  onAdvance?: (data?: UserInteractionData) => void
  isRelative?: boolean
  options?: string[]
  placeholder?: string

  // Avatar related
  avatarWidth: number
  avatarHeight: number
  avatarScaleMode?: 'contain' | 'cover' | 'stretch'
  avatarStyle?: React.CSSProperties
  avatarSmoothing?: boolean
  eyesOptions?: EyesOptions

  // DialogueBubble related (optional tuning)
  bubbleOptions?: Omit<DialogueBubbleProps, 'text' | 'onAdvance' | 'options' | 'placeholder'>
  bubbleClassName?: string
  bubbleStyle?: React.CSSProperties

  // Container
  className?: string
  style?: React.CSSProperties
  initialPosition?: DragPosition
  isDraggable?: boolean
}

export default function DraggableAvatarBubble(
  props: DraggableAvatarBubbleProps
): React.JSX.Element {
  const {
    chatText,
    onAdvance,
    options,
    placeholder,
    avatarWidth,
    avatarHeight,
    avatarScaleMode = 'contain',
    avatarStyle,
    avatarSmoothing,
    eyesOptions,
    bubbleOptions,
    bubbleClassName,
    bubbleStyle,
    className,
    style,
    initialPosition,
    isRelative = false,
    isDraggable = true
  } = props

  const [position, setPosition] = useState<DragPosition>(() => {
    // 盡量貼近視窗左下角作為預設初始位置
    const y0 =
      typeof window !== 'undefined' ? Math.max(24, window.innerHeight - (avatarHeight + 60)) : 300
    return initialPosition ?? { x: 24, y: y0 }
  })

  const draggingRef = useRef<boolean>(false)
  const dragStartRef = useRef<DragPosition>({ x: 0, y: 0 })
  const startPosRef = useRef<DragPosition>({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: MouseEvent): void => {
      if (!draggingRef.current) return
      const dx = e.clientX - dragStartRef.current.x
      const dy = e.clientY - dragStartRef.current.y
      setPosition({ x: startPosRef.current.x + dx, y: startPosRef.current.y + dy })
    }
    const onUp = (): void => {
      draggingRef.current = false
      window.api?.setOverlayIgnoreMouse(true)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [])

  const onMouseDown = (e: React.MouseEvent): void => {
    draggingRef.current = true
    dragStartRef.current = { x: e.clientX, y: e.clientY }
    startPosRef.current = { ...position }
    if (isDraggable) {
      window.api?.setOverlayIgnoreMouse(false)
      window.electron.ipcRenderer.send('overlay:set-ignore-mouse-events', false)
    }
  }

  return (
    <div
      className={`pointer-events-auto justify-start flex ${className ?? ''}`}
      style={{
        position: isRelative ? 'relative' : 'absolute',
        left: isRelative ? '0%' : position.x,
        top: isRelative ? '0%' : position.y,
        height: isRelative ? '100%' : 'auto',
        ...style
      }}
      onMouseDown={isDraggable ? onMouseDown : undefined}
      onMouseEnter={isDraggable ? () => window.api?.setOverlayIgnoreMouse(false) : undefined}
      onMouseLeave={isDraggable ? () => window.api?.setOverlayIgnoreMouse(true) : undefined}
    >
      <div className="flex items-center gap-3 select-none justify-start">
        <Avatar
          width={avatarWidth}
          height={avatarHeight}
          scaleMode={avatarScaleMode}
          smoothing={avatarSmoothing}
          style={avatarStyle}
          eyesOptions={eyesOptions}
        />
        <div className={`mb-2 ${bubbleClassName ?? ''}`} style={bubbleStyle}>
          <DialogueBubble
            text={chatText}
            onAdvance={onAdvance}
            options={options}
            placeholder={placeholder}
            {...(bubbleOptions ?? {})}
          />
        </div>
      </div>
    </div>
  )
}
