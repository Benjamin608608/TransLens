import { BrowserWindow } from 'electron'
import path from 'path'
import { IPC } from '../../shared/constants'
import type { CaptureRegion, TranslationResult } from '../../shared/types'

let overlayWindow: BrowserWindow | null = null

export function showOverlay(region: CaptureRegion, result: TranslationResult): void {
  hideOverlay()

  overlayWindow = new BrowserWindow({
    x: region.x,
    y: region.y,
    width: region.width,
    height: region.height,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.platform === 'darwin') {
    overlayWindow.setAlwaysOnTop(true, 'floating')
    overlayWindow.setVisibleOnAllWorkspaces(true)
  }

  // Start as click-through
  overlayWindow.setIgnoreMouseEvents(true, { forward: true })

  if (process.env.VITE_DEV_SERVER_URL) {
    overlayWindow.loadURL(`${process.env.VITE_DEV_SERVER_URL}overlay.html`)
  } else {
    overlayWindow.loadFile(path.join(__dirname, '../renderer/overlay.html'))
  }

  overlayWindow.webContents.on('did-finish-load', () => {
    overlayWindow?.webContents.send(IPC.OVERLAY_SHOW, result)
  })
}

export function hideOverlay(): void {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.close()
  }
  overlayWindow = null
}

export function setOverlayClickThrough(clickThrough: boolean): void {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.setIgnoreMouseEvents(clickThrough, { forward: true })
  }
}
