import OpenAI from 'openai'
import type { AIProvider } from './types'
import type { AIProviderResponse } from '../../../shared/types'
import { buildTranslationPrompt } from '../promptBuilder'

export function createOpenAIProvider(apiKey: string, model: string): AIProvider {
  return {
    name: 'openai',
    async translate(
      imageBase64: string,
      targetLanguage: string,
    ): Promise<AIProviderResponse> {
      const client = new OpenAI({ apiKey })

      const prompt = buildTranslationPrompt(targetLanguage)

      const response = await client.chat.completions.create({
        model,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${imageBase64}`,
                },
              },
            ],
          },
        ],
        max_tokens: 4096,
      })

      const text = response.choices[0]?.message?.content || '{}'
      return parseResponse(text)
    },
  }
}

function parseResponse(text: string): AIProviderResponse {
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
