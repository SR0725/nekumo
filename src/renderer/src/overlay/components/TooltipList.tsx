import React, { useMemo } from 'react'
import type { AiTooltip } from '@shared/types'
import Tooltip from './Tooltip'
import { AnimatePresence } from 'motion/react'
import FocusLightOverlay from './FocusLightOverlay'

type TooltipListProps = { tooltips: AiTooltip[] }

export default function TooltipList({ tooltips }: TooltipListProps): React.JSX.Element | null {
  const list = useMemo(() => tooltips ?? [], [tooltips])
  const keys = useMemo(() => list.map((t) => getTipKey(t)), [list])
  if (!list || list.length === 0) return null
  return (
    <>
      <AnimatePresence>
        {list.map((t, i) => (
          <Tooltip key={keys[i]} tip={t} />
        ))}
      </AnimatePresence>
      {/* 焦點燈光遮罩：顯示 2000ms，淡入/淡出 300ms */}
      <FocusLightOverlay tooltips={list} durationMs={2000} fadeMs={300} />
    </>
  )
}

function getTipKey(t: AiTooltip): string {
  if ('id' in t && t.id) return t.id
  if (t.type === 'text') {
    return `text:${t.text}:${t.x}:${t.y}:${t.fontSize ?? ''}:${t.color ?? ''}`
  }
  return `mark:${t.x}:${t.y}:${t.width}:${t.height}:${t.color ?? ''}:${t.displayText ?? ''}`
}
