import React, { useEffect, useMemo, useState } from 'react'
import type { AiTooltip } from '@shared/types'
import { motion } from 'motion/react'

type FocusLightOverlayProps = {
  tooltips: AiTooltip[]
  durationMs?: number // total including fade in/out
  fadeMs?: number
  textHoleSize?: { width: number; height: number } // px
  paddingPx?: number // extra padding around holes
}

type Hole = { x: number; y: number; width: number; height: number; rx?: number; ry?: number }

function getTipKey(t: AiTooltip): string {
  if ('id' in t && t.id) return t.id
  if (t.type === 'text') return `text:${t.text}:${t.x}:${t.y}`
  return `mark:${t.x}:${t.y}:${t.width}:${t.height}`
}

export default function FocusLightOverlay(props: FocusLightOverlayProps): React.JSX.Element | null {
  const {
    tooltips,
    durationMs = 2000,
    fadeMs = 300,
    textHoleSize = { width: 240, height: 60 },
    paddingPx = 6
  } = props
  const [triggerKey, setTriggerKey] = useState<string>('')
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 0
  )
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 0
  )

  const signature = useMemo(() => (tooltips ?? []).map((t) => getTipKey(t)).join('|'), [tooltips])

  useEffect(() => {
    if (!tooltips || tooltips.length === 0) return
    setTriggerKey(signature + ':' + Date.now())
  }, [signature, tooltips])

  useEffect(() => {
    const onResize = (): void => {
      setViewportWidth(window.innerWidth)
      setViewportHeight(window.innerHeight)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const holes: Hole[] = useMemo(() => {
    if (!tooltips) return []
    const vw = viewportWidth
    const vh = viewportHeight
    const list: Hole[] = []
    for (const t of tooltips) {
      if (t.type === 'mark') {
        const w = (t.width / 100) * vw
        const h = (t.height / 100) * vh
        const x = (t.x / 100) * vw
        const y = (t.y / 100) * vh
        list.push({
          x: x - paddingPx,
          y: y - paddingPx,
          width: w + paddingPx * 2,
          height: h + paddingPx * 2,
          rx: 10,
          ry: 10
        })
      } else {
        const x = (t.x / 100) * vw
        const y = (t.y / 100) * vh
        list.push({
          x: x - paddingPx,
          y: y - paddingPx,
          width: textHoleSize.width + paddingPx * 2,
          height: textHoleSize.height + paddingPx * 2,
          rx: 8,
          ry: 8
        })
      }
    }
    return list
  }, [tooltips, paddingPx, textHoleSize, viewportWidth, viewportHeight])

  if (!tooltips || tooltips.length === 0) return null

  const times = [0, fadeMs / durationMs, 1 - fadeMs / durationMs, 1]

  const maskId = `fl-mask-${triggerKey}`

  return (
    <svg
      className="fixed inset-0 pointer-events-none z-[9999]"
      aria-hidden
      width={viewportWidth}
      height={viewportHeight}
      viewBox={`0 0 ${viewportWidth} ${viewportHeight}`}
      preserveAspectRatio="none"
    >
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          maskContentUnits="userSpaceOnUse"
          x={0}
          y={0}
          width={viewportWidth}
          height={viewportHeight}
        >
          {/* 白色 = 顯示（覆蓋區），黑色 = 透明（孔洞） */}
          <rect x={0} y={0} width={viewportWidth} height={viewportHeight} fill="white" />
          {holes.map((h, i) => (
            <rect
              key={i}
              x={Math.max(0, h.x)}
              y={Math.max(0, h.y)}
              width={Math.max(0, h.width)}
              height={Math.max(0, h.height)}
              rx={h.rx ?? 0}
              ry={h.ry ?? 0}
              fill="black"
            />
          ))}
        </mask>
      </defs>

      <motion.rect
        key={triggerKey}
        x={0}
        y={0}
        width={viewportWidth}
        height={viewportHeight}
        fill="black"
        mask={`url(#${maskId})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.5, 0.5, 0] }}
        transition={{ duration: durationMs / 1000, times, ease: 'easeInOut' }}
      />
    </svg>
  )
}
