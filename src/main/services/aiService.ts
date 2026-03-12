import type { AppSettings, TranslationResult, TextRegion } from '../../shared/types'
import type { AIProvider } from './providers/types'
import { createGeminiProvider } from './providers/gemini'
import { createOpenAIProvider } from './providers/openai'
import { createAnthropicProvider } from './providers/anthropic'
import { parseRawRegions } from './responseParser'

function getProvider(settings: AppSettings): AIProvider {
  switch (settings.aiProvider) {
    case 'gemini':
      return createGeminiProvider(settings.apiKey, settings.model)
    case 'openai':
      return createOpenAIProvider(settings.apiKey, settings.model)
    case 'anthropic':
      return createAnthropicProvider(settings.apiKey, settings.model)
    default:
      throw new Error(`Unknown AI provider: ${settings.aiProvider}`)
  }
}

export async function translateImage(
  imageBase64: string,
  targetLanguage: string,
  imageWidth: number,
  imageHeight: number,
  settings: AppSettings
): Promise<TranslationResult> {
  const provider = getProvider(settings)
  const startTime = Date.now()

  const response = await provider.translate(
    imageBase64,
    targetLanguage,
    imageWidth,
    imageHeight
  )

  const regions: TextRegion[] = parseRawRegions(
    response.regions,
    imageWidth,
    imageHeight
  )

  return {
    regions,
    sourceLanguage: response.sourceLanguage,
    targetLanguage,
    processingTimeMs: Date.now() - startTime,
  }
}
