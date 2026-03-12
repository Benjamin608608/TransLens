import { app, BrowserWindow } from 'electron'
import { createTray } from './tray'
import { registerShortcuts, unregisterShortcuts } from './shortcuts'
import { setupIPC } from './ipc'
import { getSettings } from './store'

// Handle creating/removing shortcuts on Windows when installing/uninstalling
if (require('electron-squirrel-startup')) app.quit()

app.whenReady().then(() => {
  setupIPC()
  createTray()
  registerShortcuts()

  const settings = getSettings()
  if (!settings.apiKey) {
    // Open settings on first launch so user can set API key
    import('./windows/settingsWindow').then(m => m.openSettings())
  }
})

app.on('will-quit', () => {
  unregisterShortcuts()
})

// Keep app running in tray on macOS
app.on('window-all-closed', () => {
  // Don't quit - we're a tray app
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    import('./windows/settingsWindow').then(m => m.openSettings())
  }
})
