import { BrowserWindow, screen } from 'electron'
import path from 'path'

let selectionWindows: BrowserWindow[] = []

export function createSelectionWindows(): void {
  closeSelectionWindows()

  const displays = screen.getAllDisplays()

  for (const display of displays) {
    const win = new BrowserWindow({
      x: display.bounds.x,
      y: display.bounds.y,
      width: display.bounds.width,
      height: display.bounds.height,
      transparent: true,
      frame: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      hasShadow: false,
      webPreferences: {
        preload: path.join(__dirname, '../preload/preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    })

    // Set fullscreen on macOS for proper space coverage
    if (process.platform === 'darwin') {
      win.setAlwaysOnTop(true, 'screen-saver')
      win.setVisibleOnAllWorkspaces(true)
    }

    // Pass display info to the renderer
    const displayInfo = {
      id: display.id.toString(),
      x: display.bounds.x,
      y: display.bounds.y,
      width: display.bounds.width,
      height: display.bounds.height,
      scaleFactor: display.scaleFactor,
    }

    // Load the selection page
    if (process.env.VITE_DEV_SERVER_URL) {
      win.loadURL(`${process.env.VITE_DEV_SERVER_URL}selection.html`)
    } else {
      win.loadFile(path.join(__dirname, '../renderer/selection.html'))
    }

    win.webContents.on('did-finish-load', () => {
      win.webContents.send('display-info', displayInfo)
    })

    selectionWindows.push(win)
  }
}

export function closeSelectionWindows(): void {
  for (const win of selectionWindows) {
    if (!win.isDestroyed()) {
      win.close()
    }
  }
  selectionWindows = []
}
