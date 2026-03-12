import React, { useState, useEffect } from 'react'
import { TranslatedBlock } from './TranslatedBlock'
import { OverlayControls } from './OverlayControls'
import type { TranslationResult } from '../../shared/types'

export function OverlayRoot() {
  const [result, setResult] = useState<TranslationResult | null>(null)

  useEffect(() => {
    window.electronAPI.onOverlayData((data) => {
      setResult(data as TranslationResult)
    })
  }, [])

  if (!result) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
      }}>
        <div style={{
          background: 'rgba(0,0,0,0.75)',
          color: '#fff',
          padding: '8px 16px',
          borderRadius: '8px',
          fontSize: '14px',
        }}>
          Translating...
        </div>
      </div>
    )
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {result.regions.map(region => (
        <TranslatedBlock key={region.id} region={region} />
      ))}
      <OverlayControls
        sourceLanguage={result.sourceLanguage}
        processingTimeMs={result.processingTimeMs}
      />
    </div>
  )
}
