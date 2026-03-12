import React, { useRef, useState, useEffect, useCallback } from 'react'

declare global {
  interface Window {
    electronAPI: {
      completeSelection: (region: unknown) => void
      cancelSelection: () => void
      hideOverlay: () => void
      setClickThrough: (v: boolean) => void
      onOverlayData: (cb: (data: unknown) => void) => void
      getSettings: () => Promise<unknown>
      setSettings: (partial: unknown) => Promise<unknown>
      openSettings: () => void
    }
  }
}

interface DisplayInfo {
  id: string
  x: number
  y: number
  width: number
  height: number
  scaleFactor: number
}

export function SelectionCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 })
  const [displayInfo, setDisplayInfo] = useState<DisplayInfo | null>(null)

  useEffect(() => {
    const { ipcRenderer } = window.require?.('electron') ?? {}
    // Listen for display info from main process
    if (ipcRenderer) {
      ipcRenderer.on('display-info', (_: unknown, info: DisplayInfo) => {
        setDisplayInfo(info)
      })
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.electronAPI.cancelSelection()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Draw the selection overlay
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = window.innerWidth * dpr
    canvas.height = window.innerHeight * dpr
    ctx.scale(dpr, dpr)

    // Dark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight)

    if (isDrawing) {
      const x = Math.min(startPos.x, currentPos.x)
      const y = Math.min(startPos.y, currentPos.y)
      const w = Math.abs(currentPos.x - startPos.x)
      const h = Math.abs(currentPos.y - startPos.y)

      // Clear the selected region to show screen underneath
      ctx.clearRect(x, y, w, h)

      // Draw border
      ctx.strokeStyle = '#4A90D9'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 3])
      ctx.strokeRect(x, y, w, h)

      // Draw size label
      if (w > 40 && h > 20) {
        const label = `${Math.round(w)} x ${Math.round(h)}`
        ctx.setLineDash([])
        ctx.fillStyle = 'rgba(74, 144, 217, 0.9)'
        ctx.font = '12px system-ui'
        const metrics = ctx.measureText(label)
        const labelX = x + w / 2 - metrics.width / 2 - 4
        const labelY = y + h + 4
        ctx.fillRect(labelX, labelY, metrics.width + 8, 18)
        ctx.fillStyle = '#FFFFFF'
        ctx.fillText(label, labelX + 4, labelY + 13)
      }
    }
  }, [isDrawing, startPos, currentPos])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 2) {
      // Right click cancels
      window.electronAPI.cancelSelection()
      return
    }
    setIsDrawing(true)
    setStartPos({ x: e.clientX, y: e.clientY })
    setCurrentPos({ x: e.clientX, y: e.clientY })
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDrawing) return
    setCurrentPos({ x: e.clientX, y: e.clientY })
  }, [isDrawing])

  const handleMouseUp = useCallback(() => {
    if (!isDrawing) return
    setIsDrawing(false)

    const x = Math.min(startPos.x, currentPos.x)
    const y = Math.min(startPos.y, currentPos.y)
    const w = Math.abs(currentPos.x - startPos.x)
    const h = Math.abs(currentPos.y - startPos.y)

    // Minimum selection size
    if (w < 20 || h < 20) return

    const di = displayInfo || {
      id: '0',
      x: 0,
      y: 0,
      width: window.innerWidth,
      height: window.innerHeight,
      scaleFactor: window.devicePixelRatio || 1,
    }

    window.electronAPI.completeSelection({
      x: di.x + x,
      y: di.y + y,
      width: w,
      height: h,
      displayId: di.id,
      scaleFactor: di.scaleFactor,
    })
  }, [isDrawing, startPos, currentPos, displayInfo])

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100vw',
        height: '100vh',
        cursor: 'crosshair',
        display: 'block',
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={e => e.preventDefault()}
    />
  )
}
