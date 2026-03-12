import { v4 as uuidv4 } from 'uuid'
import type { TextRegion, RawTextRegion, BoundingBox } from '../../shared/types'

export function parseRawRegions(
  rawRegions: RawTextRegion[],
  imageWidth: number,
  imageHeight: number
): TextRegion[] {
  return rawRegions
    .map(raw => convertToTextRegion(raw, imageWidth, imageHeight))
    .filter(region => {
      // Remove degenerate boxes
      const { width, height } = region.boundingBox
      return width >= 5 && height >= 5
    })
}

function convertToTextRegion(
  raw: RawTextRegion,
  imageWidth: number,
  imageHeight: number
): TextRegion {
  const [yMin, xMin, yMax, xMax] = raw.box

  // Convert from 0-1000 normalized to pixel coordinates
  const box: BoundingBox = {
    x: (xMin / 1000) * imageWidth,
    y: (yMin / 1000) * imageHeight,
    width: ((xMax - xMin) / 1000) * imageWidth,
    height: ((yMax - yMin) / 1000) * imageHeight,
  }

  // Clamp to image bounds
  box.x = Math.max(0, Math.min(box.x, imageWidth))
  box.y = Math.max(0, Math.min(box.y, imageHeight))
  box.width = Math.min(box.width, imageWidth - box.x)
  box.height = Math.min(box.height, imageHeight - box.y)

  // Determine text direction
  const textDirection = isRTL(raw.originalText) ? 'rtl' : 'ltr'

  // Determine colors
  const backgroundColor = raw.bgColor || '#f0f0f0'
  const textColor = getContrastColor(backgroundColor)

  return {
    id: uuidv4(),
    originalText: raw.originalText,
    translatedText: raw.translatedText,
    boundingBox: box,
    confidence: raw.confidence,
    fontSize: 0, // Will be computed by layout engine
    textDirection,
    backgroundColor,
    textColor,
  }
}

function isRTL(text: string): boolean {
  // Check first non-whitespace char for RTL script
  const rtlRegex = /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0780-\u07BF\uFB50-\uFDFF\uFE70-\uFEFF]/
  return rtlRegex.test(text.charAt(0))
}

function getContrastColor(hexColor: string): string {
  const hex = hexColor.replace('#', '')
  if (hex.length < 6) return '#000000'

  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)

  // WCAG relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#000000' : '#FFFFFF'
}
