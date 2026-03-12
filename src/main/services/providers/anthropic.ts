import Anthropic from '@anthropic-ai/sdk'
import type { AIProvider } from './types'
import type { AIProviderResponse } from '../../../shared/types'
import { buildTranslationPrompt } from '../promptBuilder'

export function createAnthropicProvider(apiKey: string, model: string): AIProvider {
  return {
    name: 'anthropic',
    async translate(
      imageBase64: string,
      targetLanguage: string,
    ): Promise<AIProviderResponse> {
      const client = new Anthropic({ apiKey })

      const prompt = buildTranslationPrompt(targetLanguage)

      const response = await client.messages.create({
        model,
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/png',
                  data: imageBase64,
                },
              },
              {
                type: 'text',
                text: prompt,
              },
            ],
          },
        ],
      })

      const textBlock = response.content.find(b => b.type === 'text')
      const text = textBlock && 'text' in textBlock ? textBlock.text : '{}'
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
