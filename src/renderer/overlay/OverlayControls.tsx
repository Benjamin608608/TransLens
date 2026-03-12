import React from 'react'

interface Props {
  sourceLanguage: string
  processingTimeMs: number
}

export function OverlayControls({ sourceLanguage, processingTimeMs }: Props) {
  const handleMouseEnter = () => {
    window.electronAPI.setClickThrough(false)
  }

  const handleMouseLeave = () => {
    window.electronAPI.setClickThrough(true)
  }

  const handleClose = () => {
    window.electronAPI.hideOverlay()
  }

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'absolute',
        top: '-32px',
        right: '0',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        background: 'rgba(0,0,0,0.8)',
        borderRadius: '6px',
        padding: '4px 10px',
        color: '#fff',
        fontSize: '12px',
        userSelect: 'none',
      }}
    >
      <span style={{ opacity: 0.7 }}>
        {sourceLanguage.toUpperCase()} | {(processingTimeMs / 1000).toFixed(1)}s
      </span>
      <button
        onClick={handleClose}
        style={{
          background: 'none',
          border: 'none',
          color: '#fff',
          fontSize: '16px',
          cursor: 'pointer',
          padding: '0 2px',
          lineHeight: 1,
        }}
        title="Close overlay (Esc)"
      >
        x
      </button>
    </div>
  )
}
