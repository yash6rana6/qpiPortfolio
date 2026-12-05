'use client'

import { useEffect, useState } from 'react'

function HeadGuide({ side }) {
  if (side === 'reel') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="8" width="28" height="48" rx="3" /><path d="M28 25l12 7-12 7z" /></svg>
    )
  }
  if (side === 'left' || side === 'right') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}>
        <path d="M40 55v-9c7-4 11-11 11-19C51 15 43 8 32 8S15 16 15 25l-6 10h6v7c0 4 3 6 8 5h3v8" />
        <path d="M23 27h4" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="27" rx="16" ry="20" />
      <path d="M12 60c2-9 10-12 20-12s18 3 20 12" />
      {side === 'front' ? <path d="M24 25h4M36 25h4M27 37c3 2 7 2 10 0" /> : <path d="M19 20c6-9 20-9 26 0M24 14c4 8 4 20 0 28M40 14c-4 8-4 20 0 28" />}
    </svg>
  )
}

export default function MediaSlot({ slot, file, saved, progress, error, disabled, onPick }) {
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const state = error ? 'error' : file || saved ? 'ready' : 'empty'

  return (
    <div className={`shatter-slot ${slot.kind === 'video' ? 'is-reel' : ''}`} data-state={state}>
      <label htmlFor={`talent-${slot.key}`} className="shatter-slot-face">
        {preview && slot.kind === 'image' && <img src={preview} alt={`${slot.label} preview`} />}
        {preview && slot.kind === 'video' && <video src={preview} muted playsInline loop autoPlay />}
        {!preview && <HeadGuide side={slot.key} />}
        <span className="shatter-slot-meta">
          <strong>{slot.label}</strong>
          <span className="cine-mono">{file ? 'Tap to change' : saved ? 'Saved · tap to replace' : slot.hint}</span>
        </span>
        {progress !== undefined && progress !== null && (
          <span className="shatter-progress" role="progressbar" aria-label={`${slot.label} upload`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            <i style={{ width: `${progress}%` }} />
          </span>
        )}
      </label>
      <input
        id={`talent-${slot.key}`}
        type="file"
        accept={slot.accept}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          const picked = e.target.files?.[0]
          e.target.value = ''
          if (picked) onPick(picked)
        }}
      />
      {error && <p role="alert" className="shatter-error">{error}</p>}
    </div>
  )
}
