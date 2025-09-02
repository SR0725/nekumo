import sharp from 'sharp'

type OutputFormat = 'jpeg' | 'png' | 'webp'

// 準備送模型用之影像：
// 1) 若寬度 > maxWidth，等比縮小至 <= maxWidth
// 2) 疊加 10% 間距的百分比網格與座標文字（利於模型以百分比思考）
// 3) 預設以 JPEG 壓縮輸出，顯著降低上傳/推理等待時間
export async function prepareModelImage(
  inputImage: Buffer,
  opts?: { maxWidth?: number; format?: OutputFormat; quality?: number }
): Promise<Buffer> {
  const meta = await sharp(inputImage).metadata()
  const origWidth = meta.width || 0
  const origHeight = meta.height || 0
  const maxWidth = opts?.maxWidth ?? 1000
  const format: OutputFormat = opts?.format ?? 'jpeg'
  const quality = opts?.quality ?? (format === 'png' ? 100 : 70)

  // 10% 網格
  const stepPercent = 10

  const scale = origWidth > maxWidth ? maxWidth / origWidth : 1
  const outWidth = Math.max(1, Math.round(origWidth * scale))
  const outHeight = Math.max(1, Math.round(origHeight * scale))

  // 建立網格 SVG
  const lines: string[] = []
  const stroke = 'red'
  const strokeWidth = 2
  const fontSize = 20
  for (let gp = 0; gp <= 100; gp += stepPercent) {
    const sx = Math.round((gp / 100) * outWidth)
    lines.push(
      `<line x1="${sx}" y1="0" x2="${sx}" y2="${outHeight}" stroke="${stroke}" stroke-width="${strokeWidth}" shape-rendering="crispEdges"/>`
    )
    lines.push(
      `<text x="${sx + 4}" y="${fontSize + 2}" font-family="monospace" font-size="${fontSize}" fill="${stroke}">${gp}%</text>`
    )
  }
  for (let gp = 0; gp <= 100; gp += stepPercent) {
    const sy = Math.round((gp / 100) * outHeight)
    lines.push(
      `<line x1="0" y1="${sy}" x2="${outWidth}" y2="${sy}" stroke="${stroke}" stroke-width="${strokeWidth}" shape-rendering="crispEdges"/>`
    )
    lines.push(
      `<text x="4" y="${sy + fontSize}" font-family="monospace" font-size="${fontSize}" fill="${stroke}">${gp}%</text>`
    )
  }
  const svg = Buffer.from(
    `<svg width="${outWidth}" height="${outHeight}" viewBox="0 0 ${outWidth} ${outHeight}" xmlns="http://www.w3.org/2000/svg">${lines.join(
      ''
    )}</svg>`
  )

  // 單一管線：resize -> composite -> encode
  let pipeline = sharp(inputImage)
    .resize({ width: outWidth, withoutEnlargement: true })
    .composite([{ input: svg, top: 0, left: 0 }])

  if (format === 'jpeg') {
    pipeline = pipeline.jpeg({ quality, mozjpeg: true })
  } else if (format === 'webp') {
    pipeline = pipeline.webp({ quality })
  } else {
    pipeline = pipeline.png({ compressionLevel: 9 })
  }

  return pipeline.toBuffer()
}
