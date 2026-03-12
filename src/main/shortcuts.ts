import { globalShortcut } from 'electron'
import { getSettings } from './store'
import { createSelectionWindows } from './windows/selectionWindow'

let registeredHotkey: string | null = null

export function registerShortcuts(): void {
  const settings = getSettings()
  registerHotkey(settings.hotkey)
}

export function registerHotkey(hotkey: string): void {
  if (registeredHotkey) {
    globalShortcut.unregister(registeredHotkey)
  }

  const success = globalShortcut.register(hotkey, () => {
    createSelectionWindows()
  })

  if (success) {
    registeredHotkey = hotkey
  } else {
    console.error(`Failed to register hotkey: ${hotkey}`)
  }
}

export function unregisterShortcuts(): void {
  globalShortcut.unregisterAll()
  registeredHotkey = null
}
