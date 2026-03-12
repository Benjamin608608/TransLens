import Store from 'electron-store'
import { safeStorage } from 'electron'
import { DEFAULT_SETTINGS } from '../shared/constants'
import type { AppSettings } from '../shared/types'

const store = new Store<{
  settings: AppSettings
  encryptedApiKey: string
}>({
  defaults: {
    settings: DEFAULT_SETTINGS,
    encryptedApiKey: '',
  },
})

export function getSettings(): AppSettings {
  const settings = store.get('settings')
  // Decrypt API key
  const encrypted = store.get('encryptedApiKey')
  if (encrypted && safeStorage.isEncryptionAvailable()) {
    try {
      settings.apiKey = safeStorage.decryptString(Buffer.from(encrypted, 'base64'))
    } catch {
      settings.apiKey = ''
    }
  }
  return settings
}

export function setSettings(partial: Partial<AppSettings>): void {
  const current = store.get('settings')
  const updated = { ...current, ...partial }

  // Encrypt API key separately
  if (partial.apiKey !== undefined && safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(partial.apiKey)
    store.set('encryptedApiKey', encrypted.toString('base64'))
    updated.apiKey = '' // Don't store plaintext
  }

  store.set('settings', updated)
}

export { store }
