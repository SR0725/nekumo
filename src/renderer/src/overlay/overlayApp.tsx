import React, { useEffect, useState } from 'react'
import type { AiTooltip } from '@shared/types'
import DraggableAvatarBubble from '../components/DraggableAvatarBubble'
import DebugText from './components/DebugText'
import TooltipList from './components/TooltipList'

export default function OverlayApp(): React.JSX.Element {
  const [chatText, setChatText] = useState<string | null>(null)
  const [tooltips, setTooltips] = useState<AiTooltip[] | null>(null)
  const [debugText, setDebugText] = useState<string>('')

  // Overlay store events
  useEffect(() => {
    let unsub: (() => void) | undefined
    ;(async () => {
      const ui = await window.api.getOverlayUI()
      setChatText(ui.chatText)
      setTooltips(ui.tooltips as AiTooltip[] | null)
      setDebugText(ui.debugText)
      unsub = window.api.onOverlayUpdated((nu) => {
        setChatText(nu.chatText)
        setTooltips(nu.tooltips as AiTooltip[] | null)
        setDebugText(nu.debugText)
      })
    })()
    return () => {
      if (unsub) unsub()
    }
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none select-none">
      {Array.isArray(tooltips) && tooltips.length > 0 && (
        <TooltipList tooltips={tooltips as AiTooltip[]} />
      )}

      {debugText && <DebugText debugText={debugText} />}

      {/* 可拖曳 Avatar + 對話框 */}
      <DraggableAvatarBubble
        chatText={chatText ?? '點擊以開始對話'}
        onAdvance={() => window.api.aiNextStep()}
        avatarWidth={300}
        avatarHeight={300}
        avatarScaleMode="contain"
        avatarSmoothing
        avatarStyle={{ opacity: 0.5 }}
        eyesOptions={{
          leftEyeCenterSrc: { x: 453, y: 325 },
          rightEyeCenterSrc: { x: 710, y: 325 },
          eyeEllipseRadiusSrc: { radiusX: 42, radiusY: 48 },
          pupilBaseSizePx: 36,
          pupilVisibleFrames: [0],
          debugEyes: false
        }}
      />
    </div>
  )
}
