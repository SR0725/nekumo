import { useRef, useState } from 'react'

function useKeepInViewport(): {
  ref: React.RefObject<HTMLDivElement | null>
  offset: { x: number; y: number }
  recalc: () => void
} {
  const ref = useRef<HTMLDivElement | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  const recalc = (): void => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    let dx = 0
    let dy = 0
    const pad = 8
    const vw = window.innerWidth
    const vh = window.innerHeight
    if (rect.right > vw - pad) dx = Math.min(0, vw - pad - rect.right)
    if (rect.left < pad) dx = Math.max(dx, pad - rect.left)
    if (rect.bottom > vh - pad) dy = Math.min(0, vh - pad - rect.bottom)
    if (rect.top < pad) dy = Math.max(dy, pad - rect.top)
    if (dx !== 0 || dy !== 0) setOffset({ x: dx, y: dy })
    else if (offset.x !== 0 || offset.y !== 0) setOffset({ x: 0, y: 0 })
  }

  return { ref, offset, recalc }
}

export default useKeepInViewport
