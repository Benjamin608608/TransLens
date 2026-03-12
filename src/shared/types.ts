export interface TextRegion {
  id: string
  originalText: string
  translatedText: string
  boundingBox: BoundingBox
  confidence: number
  fontSize: number
  textDirection: 'ltr' | 'rtl'
  backgroundColor: string
  textColor: string
}

export interface BoundingBox {
  x: number
  y: number
  width: number
  height: number
}

export interface CaptureRegion {
  x: number
  y: number
  width: number
  height: number
  displayId: string
  scaleFactor: number
}

export interface TranslationResult {
  regions: TextRegion[]
  sourceLanguage: string
  targetLanguage: string
  processingTimeMs: number
}

export interface AppSettings {
  aiProvider: 'openai' | 'anthropic' | 'gemini'
  apiKey: string
  model: string
  targetLanguage: string
  hotkey: string
  overlayOpacity: number
  fontFamily: string
}

export interface AIProviderResponse {
  regions: RawTextRegion[]
  sourceLanguage: string
}

export interface RawTextRegion {
  originalText: string
  translatedText: string
  box: [number, number, number, number] // [y_min, x_min, y_max, x_max] normalized 0-1000
  confidence: number
  bgColor?: string
}
