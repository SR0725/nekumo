import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FaChevronDown } from 'react-icons/fa'

export type UserInteractionData = {
  selectedOption?: string
  inputValue?: string
}

export type DialogueBubbleProps = {
  text: string
  className?: string
  style?: React.CSSProperties
  typingSpeedMs?: number
  charsPerTick?: number
  resetBeforeTypeDelayMs?: number
  onAdvance?: (data?: UserInteractionData) => void
  showCaret?: boolean
  options?: string[]
  placeholder?: string
}

/**
 * 對話寬元件（靠近 Avatar 顯示）
 * - 規則：
 *   1) 若新文字以「舊文字為前綴」延伸，則在既有文字基礎上繼續打字（LLM Stream 效果）
 *   2) 否則視為「完全變化」，會先清空再以打字機動畫輸入新文字
 * - 點擊時：若仍在打字則立即完成，否則觸發 onAdvance() 由外部跳下一句
 */
export default function DialogueBubble(props: DialogueBubbleProps): React.JSX.Element {
  const {
    text,
    className,
    style,
    typingSpeedMs = 28,
    charsPerTick = 1,
    resetBeforeTypeDelayMs = 40,
    onAdvance,
    showCaret = true,
    options,
    placeholder
  } = props

  const targetRef = useRef<string>('')
  const prevTargetRef = useRef<string>('')
  const [rendered, setRendered] = useState<string>('')
  const renderedRef = useRef<string>('')
  const [isTyping, setIsTyping] = useState<boolean>(false)
  const [inputValue, setInputValue] = useState<string>('')

  // 追蹤 rendered 最新值供 interval 使用
  useEffect(() => {
    renderedRef.current = rendered
  }, [rendered])

  // 核心規則：監聽 text 改變，決定延伸或重置
  useEffect(() => {
    let timeoutId: number | null = null

    const newText = text ?? ''
    const prevTarget = prevTargetRef.current

    const isExtension = prevTarget.length > 0 && newText.startsWith(prevTarget)

    targetRef.current = newText

    if (newText === prevTarget) {
      // 內容相同，不動作，但若尚未打完仍持續
      if (renderedRef.current.length < newText.length) setIsTyping(true)
    } else if (isExtension) {
      // 延伸：保持已顯示內容，持續打字到新長度
      setIsTyping(true)
    } else {
      // 完全變化：先清空再重打
      setRendered('')
      // 稍作延遲，讓「消失後再出現」更自然
      timeoutId = window.setTimeout(() => setIsTyping(true), resetBeforeTypeDelayMs)
    }

    prevTargetRef.current = newText

    return () => {
      if (timeoutId != null) window.clearTimeout(timeoutId)
    }
  }, [text, resetBeforeTypeDelayMs])

  // 打字機主循環
  useEffect(() => {
    if (!isTyping) return

    const tick = (): void => {
      const target = targetRef.current
      const current = renderedRef.current
      if (current.length >= target.length) {
        setIsTyping(false)
        return
      }
      const nextLen = Math.min(target.length, current.length + Math.max(1, charsPerTick))
      setRendered(target.slice(0, nextLen))
    }

    const id = window.setInterval(tick, Math.max(8, typingSpeedMs))
    return () => window.clearInterval(id)
  }, [isTyping, typingSpeedMs, charsPerTick])

  const caretVisible = useMemo(
    () => showCaret && (isTyping || rendered.length < (targetRef.current?.length ?? 0)),
    [isTyping, rendered.length, showCaret]
  )

  const handleClick = (): void => {
    const target = targetRef.current
    const current = renderedRef.current
    // 若尚未完成打字，先瞬間補滿；否則交給上層 onAdvance
    if (current.length < target.length) {
      setRendered(target)
      setIsTyping(false)
      return
    }
    // 如果有輸入框或選項，不自動觸發 onAdvance
    if (!options && !placeholder) {
      onAdvance?.({})
    }
  }

  const handleOptionClick = (option: string): void => {
    onAdvance?.({ selectedOption: option })
  }

  const handleInputSubmit = (): void => {
    onAdvance?.({ inputValue })
    setInputValue('')
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleInputSubmit()
    }
  }

  const hasInteractiveElements = options || placeholder
  const showAdvanceButton = !hasInteractiveElements && !isTyping

  return (
    <div
      className={
        ' max-w-[48vw] w-fit w-max-[min(720px,48vw)] pointer-events-auto select-text rounded-2xl bg-white text-black text-[14px] leading-6 shadow-2xl border border-black/10 pl-4 pr-4 py-3 whitespace-pre-wrap relative' +
        (className ?? '') +
        (hasInteractiveElements ? ' cursor-default' : ' cursor-pointer')
      }
      style={style}
      role={hasInteractiveElements ? 'dialog' : 'button'}
      tabIndex={hasInteractiveElements ? -1 : 0}
      onClick={hasInteractiveElements ? undefined : handleClick}
      onKeyDown={
        hasInteractiveElements
          ? undefined
          : (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleClick()
              }
            }
      }
      aria-label={hasInteractiveElements ? '對話內容' : '對話內容（點擊以繼續）'}
    >
      {rendered}
      {caretVisible && (
        <span className="inline-block w-[6px] h-[1.25em] align-[-0.2em] ml-[2px] bg-white/80 animate-pulse" />
      )}

      {!isTyping && options && (
        <div className="mt-3 space-y-2">
          {options.map((option, index) => (
            <button
              key={index}
              className="block w-full text-left px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors"
              onClick={() => handleOptionClick(option)}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      {!isTyping && placeholder && (
        <div className="mt-3">
          <input
            type="text"
            placeholder={placeholder}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleInputKeyDown}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            autoFocus
          />
        </div>
      )}

      {showAdvanceButton && (
        <div className="absolute top-1/2 -translate-y-1/2 right-3">
          <FaChevronDown className="text-gray-500 animate-bounce" />
        </div>
      )}
    </div>
  )
}
