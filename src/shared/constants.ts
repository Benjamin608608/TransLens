export const IPC = {
  SELECTION_START: 'selection:start',
  SELECTION_COMPLETE: 'selection:complete',
  SELECTION_CANCEL: 'selection:cancel',
  TRANSLATE_REGION: 'translate:region',
  TRANSLATE_RESULT: 'translate:result',
  TRANSLATE_ERROR: 'translate:error',
  TRANSLATE_PROGRESS: 'translate:progress',
  OVERLAY_SHOW: 'overlay:show',
  OVERLAY_HIDE: 'overlay:hide',
  OVERLAY_SET_CLICKTHROUGH: 'overlay:set-clickthrough',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
  SETTINGS_OPEN: 'settings:open',
} as const

export const DEFAULT_SETTINGS = {
  aiProvider: 'gemini' as const,
  apiKey: '',
  model: 'gemini-2.0-flash',
  targetLanguage: 'zh-TW',
  hotkey: 'CommandOrControl+Shift+T',
  overlayOpacity: 0.95,
  fontFamily: 'system-ui, "Noto Sans", sans-serif',
}

export const MODELS: Record<string, { label: string; value: string }[]> = {
  gemini: [
    { label: 'Gemini 2.0 Flash', value: 'gemini-2.0-flash' },
    { label: 'Gemini 2.5 Pro', value: 'gemini-2.5-pro-preview-05-06' },
  ],
  openai: [
    { label: 'GPT-4o', value: 'gpt-4o' },
    { label: 'GPT-4o mini', value: 'gpt-4o-mini' },
  ],
  anthropic: [
    { label: 'Claude Sonnet 4', value: 'claude-sonnet-4-20250514' },
    { label: 'Claude Haiku 3.5', value: 'claude-haiku-4-5-20251001' },
  ],
}
