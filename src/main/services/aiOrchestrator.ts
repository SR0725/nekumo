import type { BrowserWindow } from 'electron'
import { courseStore } from '../state/courseStore'
import { capturePrimaryDisplay } from '../utils/capture'
import { prepareModelImage } from '../utils/imageGrid'
import { overlayStore } from '../state/overlayStore'
import { randomUUID } from 'crypto'
// import { parse } from 'partial-json'
import fs from 'fs'
export class AiOrchestrator {
  async runWithStreaming(targetWindow: BrowserWindow | null): Promise<void> {
    try {
      const startTime = new Date().getTime()
      const shot = await capturePrimaryDisplay()
      // 使用較小寬度與 JPEG 壓縮以降低延遲
      await prepareModelImage(shot.image, {
        maxWidth: 768,
        format: 'jpeg',
        quality: 70
      })
      const imageTimeDiff = new Date().getTime() - startTime

      // 串流完成後取得最終物件
      // const { object: result, usage: cost } = await this.engine.runOnce({
      //   goal,
      //   currentStep,
      //   notes,
      //   screenshotBase64: base64
      // })
      const { result, cost } = JSON.parse(fs.readFileSync('result.json', 'utf8'))

      const totalCostTime = new Date().getTime() - startTime

      const newMemory = result?.newMemory
      if (typeof newMemory === 'string' && newMemory.trim().length > 0) {
        courseStore.appendMemory(newMemory)
      }

      overlayStore.applyPatch({
        chatText: result?.chatText ?? null,
        tooltips: result?.tooltips
          ? result?.tooltips.map((t) => ({ ...t, id: randomUUID() ?? '' }))
          : null,
        debugText: `processImageTime: ${imageTimeDiff}ms\nTotalTime: ${totalCostTime}ms\n${JSON.stringify(result, null, 2)}\n\ncost: ${JSON.stringify(cost, null, 2)}`
      })

      // const result = await this.engine.stream({
      //   goal,
      //   currentStep,
      //   notes,
      //   screenshotBase64: base64
      // })

      // // 以部分物件串流方式增量更新 UI
      // let firstStreamTime = 0
      // let isStartTimer = false
      // let finalText = ''
      // try {
      //   for await (const textPart of result.textStream) {
      //     if (!isStartTimer) {
      //       isStartTimer = true
      //       firstStreamTime = new Date().getTime() - startTime
      //     }
      //     finalText += textPart
      //     if (textPart)
      //       overlayStore.setDebugText(
      //         `processImageTime: ${imageTimeDiff}ms\nfirstStreamTime: ${firstStreamTime}ms\n${finalText}`
      //       )

      //     // overlayStore.applyPatch(currentObject)
      //   }
      // } catch (streamErr) {
      //   console.error('streamErr', streamErr)
      //   overlayStore.setDebugText(`ERROR: ${String(streamErr)}`)
      // }

      // overlayStore.setDebugText(
      //   `processImageTime: ${imageTimeDiff}ms\nfirstStreamTime: ${firstStreamTime}ms\nfinishTime: ${new Date().getTime() - startTime}ms\n${finalText}`
      // )
      // // 串流完成後取得最終物件
      // const finalObject = parse(finalText.slice(finalText.indexOf('{')))
      // const cost = await result.usage

      // const newMemory = finalObject?.newMemory
      // if (typeof newMemory === 'string' && newMemory.trim().length > 0) {
      //   courseStore.appendMemory(newMemory)
      // }

      // overlayStore.applyPatch({
      //   chatText: finalObject?.chatText ?? null,
      //   tooltips: finalObject?.tooltips
      //     ? finalObject?.tooltips.map((t) => ({ ...t, id: randomUUID() ?? '' }))
      //     : null,
      //   debugText: `processImageTime: ${imageTimeDiff}ms\nfirstStreamTime: ${firstStreamTime}ms\n${JSON.stringify(finalObject, null, 2)}\n\ncost: ${JSON.stringify(cost, null, 2)}`
      // })
    } catch (err) {
      if (targetWindow && !targetWindow.isDestroyed()) {
        targetWindow.webContents.send('ai:error', { message: String(err) })
      }
    }
  }
}
