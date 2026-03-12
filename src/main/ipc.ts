import { ipcMain } from 'electron'
import { IPC } from '../shared/constants'
import { getSettings, setSettings } from './store'
import { startCapture } from './services/captureService'
import { translateImage } from './services/aiService'
import { postProcessLayout } from './services/overlayLayoutEngine'
import { showOverlay, hideOverlay, setOverlayClickThrough } from './windows/overlayWindow'
import { closeSelectionWindows } from './windows/selectionWindow'
import type { CaptureRegion } from '../shared/types'

export function setupIPC(): void {
  ipcMain.handle(IPC.SETTINGS_GET, () => {
    return getSettings()
  })

  ipcMain.handle(IPC.SETTINGS_SET, (_, partial) => {
    setSettings(partial)
    return getSettings()
  })

  ipcMain.on(IPC.SELECTION_COMPLETE, async (_, region: CaptureRegion) => {
    closeSelectionWindows()

    try {
      // Small delay to let selection windows close
      await new Promise(r => setTimeout(r, 150))

      const imageBase64 = await startCapture(region)
      const settings = getSettings()
      const result = await translateImage(
        imageBase64,
        settings.targetLanguage,
        region.width * region.scaleFactor,
        region.height * region.scaleFactor,
        settings
      )

      const processed = postProcessLayout(
        result.regions,
        region.width,
        region.height
      )

      showOverlay(region, {
        regions: processed,
        sourceLanguage: result.sourceLanguage,
        targetLanguage: result.targetLanguage,
        processingTimeMs: result.processingTimeMs,
      })
    } catch (error) {
      console.error('Translation failed:', error)
    }
  })

  ipcMain.on(IPC.SELECTION_CANCEL, () => {
    closeSelectionWindows()
  })

  ipcMain.on(IPC.OVERLAY_HIDE, () => {
    hideOverlay()
  })

  ipcMain.on(IPC.OVERLAY_SET_CLICKTHROUGH, (_, clickThrough: boolean) => {
    setOverlayClickThrough(clickThrough)
  })
}
