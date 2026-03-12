import { desktopCapturer, screen } from 'electron'
import type { CaptureRegion } from '../../shared/types'

export async function startCapture(region: CaptureRegion): Promise<string> {
  const display = screen.getAllDisplays().find(
    d => d.id.toString() === region.displayId
  ) || screen.getPrimaryDisplay()

  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: {
      width: display.bounds.width * display.scaleFactor,
      height: display.bounds.height * display.scaleFactor,
    },
  })

  // Find the source matching our display
  const source = sources.find(s => s.display_id === region.displayId)
    || sources[0]

  if (!source) {
    throw new Error('No screen source available')
  }

  const fullImage = source.thumbnail

  // Crop to the selected region (in physical pixels)
  const cropRect = {
    x: Math.round((region.x - display.bounds.x) * region.scaleFactor),
    y: Math.round((region.y - display.bounds.y) * region.scaleFactor),
    width: Math.round(region.width * region.scaleFactor),
    height: Math.round(region.height * region.scaleFactor),
  }

  const cropped = fullImage.crop(cropRect)
  return cropped.toPNG().toString('base64')
}
