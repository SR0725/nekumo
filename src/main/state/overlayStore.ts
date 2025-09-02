import { BrowserWindow } from 'electron'
import { EventEmitter } from 'events'
import type { OverlayUIState, AiTooltip } from '../../shared/types'

export class OverlayStore {
  private state: OverlayUIState = {
    chatText: null,
    tooltips: null,
    debugText: ''
  }
  private readonly emitter = new EventEmitter()

  onDidChange(listener: (snapshot: OverlayUIState) => void): () => void {
    this.emitter.on('change', listener)
    return () => this.emitter.off('change', listener)
  }

  getSnapshot(): OverlayUIState {
    return {
      chatText: this.state.chatText,
      tooltips: this.state.tooltips ? [...this.state.tooltips] : null,
      debugText: this.state.debugText
    }
  }

  setChatText(text: string | null): OverlayUIState {
    this.state.chatText = text
    this.broadcast()
    return this.getSnapshot()
  }

  setTooltips(tips: AiTooltip[] | null): OverlayUIState {
    this.state.tooltips = tips ? [...tips] : null
    this.broadcast()
    return this.getSnapshot()
  }

  setDebugText(text: string): OverlayUIState {
    this.state.debugText = text
    this.broadcast()
    return this.getSnapshot()
  }

  applyPatch(
    patch: Partial<Pick<OverlayUIState, 'chatText' | 'tooltips' | 'debugText'>>
  ): OverlayUIState {
    if ('chatText' in patch) this.state.chatText = patch.chatText ?? null
    if ('tooltips' in patch) this.state.tooltips = (patch.tooltips as AiTooltip[] | null) ?? null
    if ('debugText' in patch && typeof patch.debugText === 'string')
      this.state.debugText = patch.debugText
    this.broadcast()
    return this.getSnapshot()
  }

  private broadcast(): void {
    const snapshot = this.getSnapshot()
    for (const win of BrowserWindow.getAllWindows()) {
      win.webContents.send('overlay:updated', snapshot)
    }
    this.emitter.emit('change', snapshot)
  }
}

export const overlayStore = new OverlayStore()
