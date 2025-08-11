import React, { useEffect, useRef, useState } from 'react'
import type { User, CurrentCourse } from '@shared/types'

type DragPosition = {
  x: number
  y: number
}

export default function OverlayApp(): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null)
  const [course, setCourse] = useState<CurrentCourse | null>(null)
  const [buttonPos, setButtonPos] = useState<DragPosition>({ x: 40, y: 40 })
  const draggingRef = useRef<boolean>(false)
  const dragStartRef = useRef<DragPosition>({ x: 0, y: 0 })
  const btnStartRef = useRef<DragPosition>({ x: 0, y: 0 })

  useEffect(() => {
    let unsubscribe: (() => void) | undefined
    let unsubCourse: (() => void) | undefined
    ;(async () => {
      const u = await window.api.getUser()
      setUser(u)
      unsubscribe = window.api.onUserUpdated((nu) => setUser(nu))
      const c = await window.api.getCurrentCourse()
      setCourse(c)
      unsubCourse = window.api.onCourseUpdated((snap) => setCourse(snap))
    })()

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
      if (unsubscribe) unsubscribe()
      if (unsubCourse) unsubCourse()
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
    <div className="fixed inset-0 pointer-events-none select-none">
      <button
        className="pointer-events-auto bg-blue-600 text-white px-4 py-2 rounded shadow-lg"
        onMouseEnter={() => window.api?.setOverlayIgnoreMouse(false)}
        onMouseLeave={() => window.api?.setOverlayIgnoreMouse(true)}
        onMouseDown={onMouseDown}
        onClick={onClick}
        style={{ position: 'absolute', left: buttonPos.x, top: buttonPos.y }}
      >
        {user ? `Hi, ${user.name}` : '載入中...'}
        {course ? ` · ${course.course.title}（${course.status}）` : ''}
      </button>
    </div>
  )
}
