import type { TextRegion } from '../../shared/types'

export function postProcessLayout(
  regions: TextRegion[],
  displayWidth: number,
  displayHeight: number
): TextRegion[] {
  let processed = regions

  // Clamp all boxes to display bounds
  processed = processed.map(r => ({
    ...r,
    boundingBox: {
      x: Math.max(0, Math.min(r.boundingBox.x, displayWidth)),
      y: Math.max(0, Math.min(r.boundingBox.y, displayHeight)),
      width: Math.min(r.boundingBox.width, displayWidth - Math.max(0, r.boundingBox.x)),
      height: Math.min(r.boundingBox.height, displayHeight - Math.max(0, r.boundingBox.y)),
    },
  }))

  // Remove degenerate boxes
  processed = processed.filter(
    r => r.boundingBox.width >= 5 && r.boundingBox.height >= 5
  )

  // Merge heavily overlapping regions
  processed = mergeOverlapping(processed, 0.5)

  // Compute font sizes
  processed = processed.map(r => ({
    ...r,
    fontSize: computeFontSize(r),
  }))

  return processed
}

function computeFontSize(region: TextRegion): number {
  const { width, height } = region.boundingBox
  const text = region.translatedText

  // Start with font size matching box height (single line)
  let fontSize = height * 0.8

  // Estimate if text fits width at this size
  const avgCharWidth = fontSize * 0.55
  const estimatedWidth = text.length * avgCharWidth

  if (estimatedWidth > width) {
    // Try to fit on one line
    const reduced = (width / text.length) / 0.55
    if (reduced >= 8) {
      fontSize = reduced
    } else {
      // Allow wrapping, use a reasonable size
      fontSize = Math.max(Math.min(height * 0.6, 16), 8)
    }
  }

  // Clamp to reasonable range
  return Math.round(Math.max(8, Math.min(fontSize, 72)))
}

function mergeOverlapping(regions: TextRegion[], threshold: number): TextRegion[] {
  const merged: TextRegion[] = []
  const used = new Set<number>()

  for (let i = 0; i < regions.length; i++) {
    if (used.has(i)) continue

    let current = regions[i]

    for (let j = i + 1; j < regions.length; j++) {
      if (used.has(j)) continue

      const overlap = computeOverlap(current.boundingBox, regions[j].boundingBox)
      if (overlap > threshold) {
        // Merge: union bounding boxes, concatenate text
        current = {
          ...current,
          originalText: current.originalText + '\n' + regions[j].originalText,
          translatedText: current.translatedText + '\n' + regions[j].translatedText,
          boundingBox: unionBoxes(current.boundingBox, regions[j].boundingBox),
        }
        used.add(j)
      }
    }

    merged.push(current)
  }

  return merged
}

function computeOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
): number {
  const overlapX = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x))
  const overlapY = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
  const overlapArea = overlapX * overlapY
  const minArea = Math.min(a.width * a.height, b.width * b.height)
  return minArea > 0 ? overlapArea / minArea : 0
}

function unionBoxes(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
) {
  const x = Math.min(a.x, b.x)
  const y = Math.min(a.y, b.y)
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  }
}
