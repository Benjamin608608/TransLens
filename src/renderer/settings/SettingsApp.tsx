import React, { useState, useEffect } from 'react'
import type { AppSettings } from '../../shared/types'
import { LANGUAGES } from '../../shared/languages'
import { MODELS } from '../../shared/constants'

const PROVIDERS = [
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic Claude' },
]

export function SettingsApp() {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [saved, setSaved] = useState(false)
  const [apiKeyInput, setApiKeyInput] = useState('')

  useEffect(() => {
    window.electronAPI.getSettings().then((s) => {
      const loaded = s as AppSettings
      setSettings(loaded)
      setApiKeyInput(loaded.apiKey || '')
    })
  }, [])

  if (!settings) return <div style={{ padding: 20 }}>Loading...</div>

  const handleSave = async () => {
    await window.electronAPI.setSettings({
      ...settings,
      apiKey: apiKeyInput,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const update = (partial: Partial<AppSettings>) => {
    setSettings(prev => prev ? { ...prev, ...partial } : prev)
  }

  const models = MODELS[settings.aiProvider] || []

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', fontFamily: 'system-ui' }}>
      <h2 style={{ marginBottom: 20, fontSize: 20 }}>TransLens Settings</h2>

      {/* AI Provider */}
      <Section title="AI Provider">
        <Label text="Provider">
          <select
            value={settings.aiProvider}
            onChange={e => {
              const provider = e.target.value as AppSettings['aiProvider']
              const defaultModel = MODELS[provider]?.[0]?.value || ''
              update({ aiProvider: provider, model: defaultModel })
            }}
            style={selectStyle}
          >
            {PROVIDERS.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </Label>

        <Label text="Model">
          <select
            value={settings.model}
            onChange={e => update({ model: e.target.value })}
            style={selectStyle}
          >
            {models.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </Label>

        <Label text="API Key">
          <input
            type="password"
            value={apiKeyInput}
            onChange={e => setApiKeyInput(e.target.value)}
            placeholder="Enter your API key..."
            style={inputStyle}
          />
        </Label>
      </Section>

      {/* Translation */}
      <Section title="Translation">
        <Label text="Target Language">
          <select
            value={settings.targetLanguage}
            onChange={e => update({ targetLanguage: e.target.value })}
            style={selectStyle}
          >
            {LANGUAGES.map(l => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </Label>

        <Label text="Hotkey">
          <input
            type="text"
            value={settings.hotkey}
            onChange={e => update({ hotkey: e.target.value })}
            style={inputStyle}
            placeholder="CommandOrControl+Shift+T"
          />
        </Label>
      </Section>

      {/* Save */}
      <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={handleSave} style={buttonStyle}>
          Save Settings
        </button>
        {saved && <span style={{ color: '#22c55e', fontSize: 14 }}>Saved!</span>}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h3 style={{ fontSize: 14, color: '#666', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
        {title}
      </h3>
      {children}
    </div>
  )
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: 'block', fontSize: 13, color: '#333', marginBottom: 4 }}>
        {text}
      </label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '1px solid #ccc',
  borderRadius: 6,
  fontSize: 14,
  outline: 'none',
}

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  background: '#fff',
}

const buttonStyle: React.CSSProperties = {
  padding: '8px 24px',
  background: '#4A90D9',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  fontSize: 14,
  cursor: 'pointer',
}
