import React, { useEffect, useMemo, useState } from 'react'
import pupilImgUrl from '../../../assets/eye.png'

export type EyesOptions = {
  leftEyeCenterSrc?: { x: number; y: number }
  rightEyeCenterSrc?: { x: number; y: number }
  eyeEllipseRadiusSrc?: { radiusX: number; radiusY: number }
  pupilImageUrl?: string
  pupilBaseSizePx?: number
  pupilVisibleFrames?: number[]
  debugEyes?: boolean
}

type ScaleMode = 'contain' | 'cover' | 'stretch'

type RenderTransform = {
  offsetX: number
  offsetY: number
  scaleX: number
  scaleY: number
}

type EyesProps = {
  containerRef: React.RefObject<HTMLDivElement | null>
  width: number
  height: number
  renderTransform: RenderTransform
  scaleMode: ScaleMode
  smoothing?: boolean
  frameIndex: number
  options: EyesOptions
}

export default function Eyes(props: EyesProps): React.JSX.Element | null {
  const {
    containerRef,
    width,
    height,
    renderTransform,
    scaleMode,
    smoothing,
    frameIndex,
    options
  } = props

  const {
    leftEyeCenterSrc,
    rightEyeCenterSrc,
    eyeEllipseRadiusSrc = { radiusX: 16, radiusY: 26 },
    pupilImageUrl = pupilImgUrl,
    pupilBaseSizePx = 24,
    pupilVisibleFrames = [0],
    debugEyes = false
  } = options

  const [mouseClient, setMouseClient] = useState<{ x: number; y: number } | null>(null)

  // 眼睛只在指定幀顯示
  const showPupil = useMemo(() => {
    return pupilVisibleFrames.includes(frameIndex)
  }, [frameIndex, pupilVisibleFrames])

  useEffect(() => {
    const onMove = (e: MouseEvent): void => {
      setMouseClient({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const getMouseInLocal = (): { x: number; y: number } | null => {
    if (!mouseClient || !containerRef.current) return null
    const rect = containerRef.current.getBoundingClientRect()
    return { x: mouseClient.x - rect.left, y: mouseClient.y - rect.top }
  }

  const computePupilPlacement = (eyeCenterSrc?: {
    x: number
    y: number
  }): { x: number; y: number; visible: boolean } | null => {
    if (!eyeCenterSrc) return null
    const mouseLocal = getMouseInLocal()
    if (!mouseLocal) return { x: 0, y: 0, visible: false }

    const { offsetX, offsetY, scaleX, scaleY } = renderTransform
    const cx = offsetX + eyeCenterSrc.x * scaleX
    const cy = offsetY + eyeCenterSrc.y * scaleY

    // 以貼圖座標的橢圓半徑，轉成顯示座標
    const a = Math.max(0, (eyeEllipseRadiusSrc?.radiusX ?? 0) * scaleX)
    const b = Math.max(0, (eyeEllipseRadiusSrc?.radiusY ?? 0) * scaleY)

    // 眼球尺寸（盡量保持不變形）
    const uniformScale = scaleMode === 'stretch' ? Math.min(scaleX, scaleY) : scaleX
    const pupilW = Math.max(1, Math.floor((pupilBaseSizePx ?? 24) * uniformScale))
    const pupilH = pupilW

    // 將眼球半徑納入邊界，避免外溢
    const aEff = Math.max(0, a - pupilW / 2)
    const bEff = Math.max(0, b - pupilH / 2)

    // 相對向量並做橢圓 clamping
    const dx = mouseLocal.x - cx
    const dy = mouseLocal.y - cy
    const denom = Math.sqrt(
      (dx * dx) / (aEff * aEff + Number.EPSILON) + (dy * dy) / (bEff * bEff + Number.EPSILON)
    )
    if (denom > 1) {
      return { x: cx + dx / denom, y: cy + dy / denom, visible: true }
    }
    return { x: cx + dx, y: cy + dy, visible: true }
  }

  const leftPlacement = showPupil ? computePupilPlacement(leftEyeCenterSrc) : null
  const rightPlacement = showPupil ? computePupilPlacement(rightEyeCenterSrc) : null

  const uniformScale =
    scaleMode === 'stretch'
      ? Math.min(renderTransform.scaleX, renderTransform.scaleY)
      : renderTransform.scaleX
  const pupilSizePx = Math.max(1, Math.floor((pupilBaseSizePx ?? 24) * uniformScale))

  return (
    <>
      {leftPlacement && leftPlacement.visible && (
        <img
          src={pupilImageUrl}
          alt="left-eye"
          draggable={false}
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            left: leftPlacement.x,
            top: leftPlacement.y,
            width: pupilSizePx,
            height: pupilSizePx,
            transform: 'translate(-50%, -50%)',
            imageRendering: smoothing ? 'auto' : 'pixelated'
          }}
        />
      )}

      {rightPlacement && rightPlacement.visible && (
        <img
          src={pupilImageUrl}
          alt="right-eye"
          draggable={false}
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            left: rightPlacement.x,
            top: rightPlacement.y,
            width: pupilSizePx,
            height: pupilSizePx,
            transform: 'translate(-50%, -50%)',
            imageRendering: smoothing ? 'auto' : 'pixelated'
          }}
        />
      )}

      {debugEyes && (leftEyeCenterSrc || rightEyeCenterSrc) && (
        <svg
          width={width}
          height={height}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {leftEyeCenterSrc && (
            <>
              <circle
                cx={renderTransform.offsetX + leftEyeCenterSrc.x * renderTransform.scaleX}
                cy={renderTransform.offsetY + leftEyeCenterSrc.y * renderTransform.scaleY}
                r={3}
                fill="#00e7ff"
              />
              <ellipse
                cx={renderTransform.offsetX + leftEyeCenterSrc.x * renderTransform.scaleX}
                cy={renderTransform.offsetY + leftEyeCenterSrc.y * renderTransform.scaleY}
                rx={(eyeEllipseRadiusSrc?.radiusX ?? 0) * renderTransform.scaleX}
                ry={(eyeEllipseRadiusSrc?.radiusY ?? 0) * renderTransform.scaleY}
                fill="none"
                stroke="#00e7ff"
                strokeDasharray="4 3"
                opacity={0.6}
              />
            </>
          )}
          {rightEyeCenterSrc && (
            <>
              <circle
                cx={renderTransform.offsetX + rightEyeCenterSrc.x * renderTransform.scaleX}
                cy={renderTransform.offsetY + rightEyeCenterSrc.y * renderTransform.scaleY}
                r={3}
                fill="#ff6b00"
              />
              <ellipse
                cx={renderTransform.offsetX + rightEyeCenterSrc.x * renderTransform.scaleX}
                cy={renderTransform.offsetY + rightEyeCenterSrc.y * renderTransform.scaleY}
                rx={(eyeEllipseRadiusSrc?.radiusX ?? 0) * renderTransform.scaleX}
                ry={(eyeEllipseRadiusSrc?.radiusY ?? 0) * renderTransform.scaleY}
                fill="none"
                stroke="#ff6b00"
                strokeDasharray="4 3"
                opacity={0.6}
              />
            </>
          )}
        </svg>
      )}
    </>
  )
}
