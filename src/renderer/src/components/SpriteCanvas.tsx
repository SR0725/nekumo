import React, { useEffect, useMemo, useRef, useState } from 'react'

export type SpriteFrame = {
  x: number
  y: number
  width: number
  height: number
}

type ScaleMode = 'contain' | 'cover' | 'stretch'

type SpriteCanvasProps = {
  imageUrl: string
  frames: SpriteFrame[]
  frameIndex: number
  displayWidth: number
  displayHeight: number
  backgroundColor?: string
  scaleMode?: ScaleMode
  smoothing?: boolean
  className?: string
  style?: React.CSSProperties
}

export default function SpriteCanvas(props: SpriteCanvasProps): React.JSX.Element {
  const {
    imageUrl,
    frames,
    frameIndex,
    displayWidth,
    displayHeight,
    backgroundColor,
    scaleMode = 'contain',
    smoothing = false,
    className,
    style
  } = props

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)

  // Load image once per imageUrl
  useEffect(() => {
    let canceled = false
    const image = new Image()
    image.onload = () => {
      if (!canceled) setImg(image)
    }
    image.onerror = () => {
      // noop: keep img as null on error
    }
    image.src = imageUrl
    return () => {
      canceled = true
    }
  }, [imageUrl])

  const frame = useMemo(() => {
    if (!Array.isArray(frames) || frames.length === 0) return null
    const safeIndex = Math.max(0, Math.min(frameIndex, frames.length - 1))
    return frames[safeIndex]
  }, [frames, frameIndex])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !img || !frame) return

    // Prepare canvas size
    canvas.width = Math.max(1, Math.floor(displayWidth))
    canvas.height = Math.max(1, Math.floor(displayHeight))

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.imageSmoothingEnabled = !!smoothing

    // Clear or fill background
    if (backgroundColor) {
      ctx.fillStyle = backgroundColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    // Compute destination rect based on scale mode
    const srcW = frame.width
    const srcH = frame.height
    const dstW = canvas.width
    const dstH = canvas.height

    let renderW = dstW
    let renderH = dstH

    if (scaleMode !== 'stretch') {
      const scaleX = dstW / srcW
      const scaleY = dstH / srcH
      const scale = scaleMode === 'contain' ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY)
      renderW = Math.max(1, Math.floor(srcW * scale))
      renderH = Math.max(1, Math.floor(srcH * scale))
    }

    const renderX = Math.floor((dstW - renderW) / 2)
    const renderY = Math.floor((dstH - renderH) / 2)

    ctx.drawImage(
      img,
      frame.x,
      frame.y,
      frame.width,
      frame.height,
      renderX,
      renderY,
      renderW,
      renderH
    )
  }, [img, frame, displayWidth, displayHeight, backgroundColor, scaleMode, smoothing])

  return <canvas ref={canvasRef} className={className} style={style} />
}
