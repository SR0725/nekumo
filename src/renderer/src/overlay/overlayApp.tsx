import React, { useEffect, useRef, useState } from 'react'

type DragPosition = {
  x: number
  y: number
}

export default function OverlayApp(): React.JSX.Element {
  const [buttonPos, setButtonPos] = useState<DragPosition>({ x: 40, y: 40 })
  const draggingRef = useRef<boolean>(false)
  const dragStartRef = useRef<DragPosition>({ x: 0, y: 0 })
  const btnStartRef = useRef<DragPosition>({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: MouseEvent): void => {
      if (!draggingRef.current) return
      const dx = e.clientX - dragStartRef.current.x
      const dy = e.clientY - dragStartRef.current.y
      setButtonPos({ x: btnStartRef.current.x + dx, y: btnStartRef.current.y + dy })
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
    btnStartRef.current = { ...buttonPos }
    window.api?.setOverlayIgnoreMouse(false)
    window.electron.ipcRenderer.send('ping')
  }

  const onClick = (): void => {
    window.api?.toggleClickThrough()
  }

  return (
    <div className="fixed inset-0 pointer-events-none select-none">
      <button
        className="pointer-events-auto bg-blue-600 text-white px-4 py-2 rounded shadow-lg"
        onMouseEnter={() => window.api?.setOverlayIgnoreMouse(false)}
        onMouseLeave={() => window.api?.setOverlayIgnoreMouse(true)}
        onMouseDown={onMouseDown}
        onClick={onClick}
        style={{ position: 'absolute', left: buttonPos.x, top: buttonPos.y }}
      >
        Overlay 按鈕
      </button>
    </div>
  )
}

