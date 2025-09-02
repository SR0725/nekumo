import { useEffect, useRef, useState } from 'react'

type DragPosition = {
  x: number
  y: number
}

interface DebugTextProps {
  debugText: string
}

function DebugText(props: DebugTextProps): React.JSX.Element {
  const { debugText } = props
  const [buttonPos, setButtonPos] = useState<DragPosition>({ x: 40, y: 300 })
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
    window.electron.ipcRenderer.send('overlay:set-ignore-mouse-events', false)
  }

  const onClick = (): void => {
    window.api?.toggleClickThrough()
  }

  return (
    <div
      className="text-[10px] text-white/80 bg-black/50 rounded px-2 py-1 max-w-[40vw] max-h-[30vh] pointer-events-auto overflow-auto whitespace-pre-wrap"
      onMouseEnter={() => window.api?.setOverlayIgnoreMouse(false)}
      onMouseLeave={() => window.api?.setOverlayIgnoreMouse(true)}
      onMouseDown={onMouseDown}
      onClick={onClick}
      style={{ position: 'absolute', left: buttonPos.x, top: buttonPos.y }}
    >
      {debugText}
    </div>
  )
}

export default DebugText
