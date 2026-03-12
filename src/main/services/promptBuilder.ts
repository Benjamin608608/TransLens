import { getLanguageLabel } from '../../shared/languages'

export function buildTranslationPrompt(targetLanguage: string): string {
  const langLabel = getLanguageLabel(targetLanguage)

  return `You are a precise OCR and translation engine. Analyze this screenshot and:

1. Detect ALL visible text blocks in the image.
2. For each text block, determine its bounding box coordinates.
3. Translate each text block to ${langLabel} (${targetLanguage}).

Return a JSON object with this exact structure:
{
  "sourceLanguage": "<detected source language ISO 639-1 code>",
  "regions": [
    {
      "originalText": "<exact text as it appears>",
      "translatedText": "<translation to ${langLabel}>",
      "box": [y_min, x_min, y_max, x_max],
      "confidence": <0.0-1.0>,
      "bgColor": "<hex background color behind text, e.g. #FFFFFF>"
    }
  ]
}

COORDINATE RULES:
- Coordinates are normalized to a 0-1000 scale where (0,0) is top-left and (1000,1000) is bottom-right.
- y_min = top edge, x_min = left edge, y_max = bottom edge, x_max = right edge.
- Be PRECISE with coordinates. Each bounding box should tightly wrap the text.

GROUPING RULES:
- Group text that belongs together logically (a sentence, a heading, a label).
- Do NOT split a single word across multiple regions.
- Do NOT merge unrelated text blocks that are visually separated.

TRANSLATION RULES:
- If the text is already in ${langLabel}, keep translatedText identical to originalText.
- Preserve formatting intent (headings stay concise, body text stays natural).
- For UI labels and buttons, keep translations short and natural.

OUTPUT RULES:
- Return ONLY the JSON object, no markdown formatting, no explanation.
- If no text is found, return {"sourceLanguage": "unknown", "regions": []}.
- Preserve line breaks within a text block using \\n.`
}
