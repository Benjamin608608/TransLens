import { GoogleGenerativeAI } from '@google/generative-ai'
import type { AIProvider } from './types'
import type { AIProviderResponse } from '../../../shared/types'
import { buildTranslationPrompt } from '../promptBuilder'

export function createGeminiProvider(apiKey: string, model: string): AIProvider {
  return {
    name: 'gemini',
    async translate(
      imageBase64: string,
      targetLanguage: string,
    ): Promise<AIProviderResponse> {
      const genAI = new GoogleGenerativeAI(apiKey)
      const genModel = genAI.getGenerativeModel({ model })

      const prompt = buildTranslationPrompt(targetLanguage)

      const result = await genModel.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: 'image/png',
            data: imageBase64,
          },
        },
      ])

      const text = result.response.text()
      return parseResponse(text)
    },
  }
}

function parseResponse(text: string): AIProviderResponse {
  // Strip markdown code fences if present
  let cleaned = text.trim()
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
  }

  const parsed = JSON.parse(cleaned)
  return {
    sourceLanguage: parsed.sourceLanguage || 'unknown',
    regions: (parsed.regions || []).map((r: Record<string, unknown>) => ({
      originalText: r.originalText as string || '',
      translatedText: r.translatedText as string || '',
      box: r.box as [number, number, number, number] || [0, 0, 0, 0],
      confidence: (r.confidence as number) || 0.5,
      bgColor: r.bgColor as string | undefined,
    })),
  }
}
