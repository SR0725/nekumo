import React, { useEffect, useMemo, useRef, useState } from 'react'
import SpriteCanvas, { type SpriteFrame } from './SpriteCanvas'
import avatarSheetUrl from '../../../assets/avatar-spirte-sheet.png'
import Eyes, { type EyesOptions } from './Eyes'

type AvatarProps = {
  width: number
  height: number
  className?: string
  style?: React.CSSProperties
  scaleMode?: 'contain' | 'cover' | 'stretch'
  backgroundColor?: string
  smoothing?: boolean
  manualFrameIndex?: number | null
  blinkMinIntervalMs?: number
  blinkMaxIntervalMs?: number
  blinkCloseMs?: number
  eyesOptions?: EyesOptions
}

const avatarFrames: SpriteFrame[] = [
  { x: 0, y: 0, width: 1024, height: 1710 / 2 }, // 眼睛張開（第一幀）
  { x: 0, y: 1710 / 2 + 4, width: 1024, height: 1710 / 2 } // 眨眼閉合（第二幀）
]

export default function Avatar(props: AvatarProps): React.JSX.Element {
  const {
    width,
    height,
    className,
    style,
    scaleMode,
    backgroundColor,
    smoothing,
    manualFrameIndex = null,
    blinkMinIntervalMs = 2500,
    blinkMaxIntervalMs = 5500,
    blinkCloseMs = 150,
    eyesOptions
  } = props

  const [autoFrameIndex, setAutoFrameIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const clampedManualIndex = useMemo(() => {
    if (manualFrameIndex == null) return null
    if (!Array.isArray(avatarFrames) || avatarFrames.length === 0) return 0
    return Math.max(0, Math.min(manualFrameIndex, avatarFrames.length - 1))
  }, [manualFrameIndex])

  // Simple blink loop: stay on frame 0 for a while, briefly switch to frame 1, then back
  useEffect(() => {
    if (clampedManualIndex != null) return // external control disables auto
    if (!Array.isArray(avatarFrames) || avatarFrames.length < 2) return

    let canceled = false
    let timer: number | undefined

    const scheduleNext = (): void => {
      const wait = Math.round(
        blinkMinIntervalMs + Math.random() * Math.max(0, blinkMaxIntervalMs - blinkMinIntervalMs)
      )
      timer = window.setTimeout(
        () => {
          if (canceled) return
          setAutoFrameIndex(1)
          const backTimer = window.setTimeout(
            () => {
              if (canceled) return
              setAutoFrameIndex(0)
              scheduleNext()
            },
            Math.max(16, blinkCloseMs)
          )
          // Store nested timer id so both are cleared on unmount
          timer = backTimer
        },
        Math.max(100, wait)
      )
    }

    setAutoFrameIndex(0)
    scheduleNext()

    return () => {
      canceled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [clampedManualIndex, blinkMinIntervalMs, blinkMaxIntervalMs, blinkCloseMs])

  const frameIndexToRender = clampedManualIndex != null ? clampedManualIndex : autoFrameIndex

  type RenderTransform = {
    offsetX: number
    offsetY: number
    scaleX: number
    scaleY: number
  }

  const currentFrame =
    avatarFrames[Math.max(0, Math.min(frameIndexToRender, avatarFrames.length - 1))]

  const renderTransform: RenderTransform = useMemo(() => {
    const srcW = currentFrame.width
    const srcH = currentFrame.height
    const dstW = Math.max(1, Math.floor(width))
    const dstH = Math.max(1, Math.floor(height))

    const scaleXRaw = dstW / srcW
    const scaleYRaw = dstH / srcH

    if (scaleMode === 'stretch') {
      // 直接鋪滿
      return {
        offsetX: 0,
        offsetY: 0,
        scaleX: scaleXRaw,
        scaleY: scaleYRaw
      }
    }

    const s =
      scaleMode === 'contain' ? Math.min(scaleXRaw, scaleYRaw) : Math.max(scaleXRaw, scaleYRaw)
    const renderW = Math.max(1, Math.floor(srcW * s))
    const renderH = Math.max(1, Math.floor(srcH * s))
    const offsetX = Math.floor((dstW - renderW) / 2)
    const offsetY = Math.floor((dstH - renderH) / 2)
    return {
      offsetX,
      offsetY,
      scaleX: s,
      scaleY: s
    }
  }, [currentFrame.height, currentFrame.width, height, scaleMode, width])

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: 'relative', width, height, ...style }}
    >
      <SpriteCanvas
        imageUrl={avatarSheetUrl}
        frames={avatarFrames}
        frameIndex={frameIndexToRender}
        displayWidth={width}
        displayHeight={height}
        scaleMode={scaleMode}
        backgroundColor={backgroundColor}
        smoothing={smoothing}
        style={{ position: 'absolute', inset: 0 }}
      />

      {eyesOptions && (
        <Eyes
          containerRef={containerRef}
          width={width}
          height={height}
          renderTransform={renderTransform}
          scaleMode={scaleMode ?? 'contain'}
          smoothing={smoothing}
          frameIndex={frameIndexToRender}
          options={eyesOptions}
        />
      )}
    </div>
  )
}
