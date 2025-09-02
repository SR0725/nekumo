import React, { useEffect, useMemo } from 'react'
import type { AiTooltip } from '@shared/types'
import './Tooltip.css'
import { motion } from 'motion/react'
import useKeepInViewport from '../hooks/useKeepInViewport'

type TooltipProps = { tip: AiTooltip }

function getTipKey(t: AiTooltip): string {
  if ('id' in t && t.id) return t.id
  // 後端尚未提供 id 時，以主要欄位拼 key（退而求其次）
  if (t.type === 'text') {
    const tt = t
    return `text:${tt.text}:${tt.x}:${tt.y}:${tt.fontSize ?? ''}:${tt.color ?? ''}`
  }
  const mm = t
  return `mark:${mm.x}:${mm.y}:${mm.width}:${mm.height}:${mm.color ?? ''}:${mm.displayText ?? ''}`
}

export default function Tooltip({ tip }: TooltipProps): React.JSX.Element | null {
  const key = useMemo(() => getTipKey(tip), [tip])
  const { ref, offset, recalc } = useKeepInViewport()
  const fullText = tip.type === 'text' ? tip.text : ''

  useEffect(() => {
    const r = (): void => recalc()
    window.addEventListener('resize', r)
    window.addEventListener('scroll', r, true)
    const id = window.setTimeout(r, 0)
    return () => {
      window.removeEventListener('resize', r)
      window.removeEventListener('scroll', r, true)
      window.clearTimeout(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (tip.type === 'text') {
    const tt = tip

    return (
      <div
        key={key}
        ref={ref}
        className="absolute pointer-events-none"
        style={{
          left: `${tt.x}%`,
          top: `${tt.y}%`,
          transform: `translate(${offset.x}px, ${offset.y}px)`
        }}
      >
        <motion.div
          initial={{ scale: 0.05, opacity: 0 }}
          animate={{
            scale: 1,
            opacity: 1,
            transition: { duration: 0.3, ease: 'easeOut' }
          }}
          exit={{ scale: 0.9, opacity: 0, transition: { duration: 0.15 } }}
          className="ut-tooltip"
          style={{
            color: tt.color ?? '#ffffff',
            fontSize: (tt.fontSize ?? 14) + 'px',
            maxWidth: 'min(80vw, 44ch)'
          }}
        >
          <div
            className="ut-corner-box"
            style={{
              ['--ut-color' as unknown as string]: (tt.color ?? '#ffffff') as string,
              ['--ut-border' as unknown as string]: '2px',
              ['--ut-corner' as unknown as string]: '10px'
            }}
          >
            <div className="ut-box-inner">
              <span className="ut-text" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {fullText}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  if (tip.type === 'mark') {
    const mm = tip
    return (
      <div
        key={key}
        ref={ref}
        className="absolute pointer-events-none"
        style={{
          left: `${mm.x}%`,
          top: `${mm.y}%`,
          width: `${mm.width}%`,
          height: `${mm.height}%`,
          transform: `translate(${offset.x}px, ${offset.y}px)`
        }}
      >
        <motion.div
          initial={{ scale: 0.05, opacity: 0, x: '-50%', y: '-50%' }}
          animate={{
            scale: 1,
            opacity: 1,
            x: 0,
            y: 0,
            transition: { duration: 0.26, ease: 'easeOut' }
          }}
          exit={{ scale: 0.9, opacity: 0, transition: { duration: 0.15 } }}
          className="ut-rect"
          style={{
            ['--ut-color' as unknown as string]: (mm.color ?? '#ffffff') as string,
            ['--ut-border' as unknown as string]: '4px',
            ['--ut-corner' as unknown as string]: '12px'
          }}
        >
          <div className="ut-corner-rect" />
          {mm.displayText && (
            <div
              className="ut-rect-label"
              style={{ color: mm.textColor ?? '#ffffff', fontSize: (mm.textFontSize ?? 14) + 'px' }}
            >
              {mm.displayText}
            </div>
          )}
        </motion.div>
      </div>
    )
  }

  return null
}
