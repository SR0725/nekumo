import screenshot from 'screenshot-desktop'
import sharp from 'sharp'

export type CaptureResult = {
  image: Buffer
  width: number
  height: number
}

export async function capturePrimaryDisplay(): Promise<CaptureResult> {
  const buffer = await screenshot({ format: 'jpg' }) // 使用 JPEG 降低體積與延遲
  const meta = await sharp(buffer).metadata()
  const width = meta.width || 0
  const height = meta.height || 0
  return { image: buffer, width, height }
}
