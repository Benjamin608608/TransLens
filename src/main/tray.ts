import { Tray, Menu, app, nativeImage } from 'electron'
import path from 'path'
import { getSettings } from './store'
import { createSelectionWindows } from './windows/selectionWindow'
import { openSettings } from './windows/settingsWindow'

let tray: Tray | null = null

export function createTray(): void {
  // Create a simple 22x22 tray icon programmatically
  const icon = nativeImage.createFromBuffer(createTrayIconBuffer())
  if (process.platform === 'darwin') {
    icon.setTemplateImage(true)
  }

  tray = new Tray(icon)
  tray.setToolTip('TransLens - Screen Translator')

  updateTrayMenu()

  if (process.platform === 'win32') {
    tray.on('click', () => {
      createSelectionWindows()
    })
  }
}

export function updateTrayMenu(): void {
  if (!tray) return

  const settings = getSettings()
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Translate Region', click: () => createSelectionWindows() },
    { type: 'separator' },
    { label: `Hotkey: ${settings.hotkey}`, enabled: false },
    { type: 'separator' },
    { label: 'Settings', click: () => openSettings() },
    { type: 'separator' },
    { label: 'Quit TransLens', click: () => app.quit() },
  ])

  tray.setContextMenu(contextMenu)
}

function createTrayIconBuffer(): Buffer {
  // Create a minimal 22x22 PNG with a "T" icon
  // Using a canvas-free approach: just use a solid color square as placeholder
  // In production, replace with a proper icon file
  const size = 22
  const channels = 4 // RGBA
  const data = Buffer.alloc(size * size * channels, 0)

  // Draw a simple "T" shape
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * channels
      const isTopBar = y >= 3 && y <= 6 && x >= 3 && x <= 18
      const isStem = x >= 9 && x <= 12 && y >= 3 && y <= 18

      if (isTopBar || isStem) {
        data[idx] = 0       // R
        data[idx + 1] = 0   // G
        data[idx + 2] = 0   // B
        data[idx + 3] = 255 // A
      }
    }
  }

  return nativeImage.createFromBuffer(data, { width: size, height: size }).toPNG()
}
