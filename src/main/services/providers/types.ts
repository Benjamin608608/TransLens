import type { AIProviderResponse } from '../../../shared/types'

export interface AIProvider {
  name: string
  translate(
    imageBase64: string,
    targetLanguage: string,
    imageWidth: number,
    imageHeight: number
  ): Promise<AIProviderResponse>
}
