import React from 'react'
import type { TextRegion } from '../../shared/types'

interface Props {
  region: TextRegion
}

export function TranslatedBlock({ region }: Props) {
  const { boundingBox, translatedText, fontSize, backgroundColor, textColor, textDirection, originalText } = region

  return (
    <div
      title={originalText}
      style={{
        position: 'absolute',
        left: `${boundingBox.x}px`,
        top: `${boundingBox.y}px`,
        width: `${boundingBox.width}px`,
        minHeight: `${boundingBox.height}px`,
        backgroundColor,
        color: textColor,
        fontSize: `${fontSize}px`,
        lineHeight: 1.25,
        fontFamily: 'system-ui, "Noto Sans", "Noto Sans CJK", sans-serif',
        padding: '1px 3px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        wordWrap: 'break-word',
        direction: textDirection,
        textAlign: textDirection === 'rtl' ? 'right' : 'left',
        borderRadius: '2px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {translatedText}
    </div>
  )
}
