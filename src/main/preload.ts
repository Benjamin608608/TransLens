import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/constants'

contextBridge.exposeInMainWorld('electronAPI', {
  // Selection
  completeSelection: (region: unknown) =>
    ipcRenderer.send(IPC.SELECTION_COMPLETE, region),
  cancelSelection: () =>
    ipcRenderer.send(IPC.SELECTION_CANCEL),

  // Overlay
  hideOverlay: () =>
    ipcRenderer.send(IPC.OVERLAY_HIDE),
  setClickThrough: (clickThrough: boolean) =>
    ipcRenderer.send(IPC.OVERLAY_SET_CLICKTHROUGH, clickThrough),
  onOverlayData: (callback: (data: unknown) => void) =>
    ipcRenderer.on(IPC.OVERLAY_SHOW, (_, data) => callback(data)),

  // Settings
  getSettings: () => ipcRenderer.invoke(IPC.SETTINGS_GET),
  setSettings: (partial: unknown) =>
    ipcRenderer.invoke(IPC.SETTINGS_SET, partial),
  openSettings: () =>
    ipcRenderer.send(IPC.SETTINGS_OPEN),
})
