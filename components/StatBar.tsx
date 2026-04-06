'use client'

import { useEffect, useRef } from 'react'

interface StatBarProps {
  label: string
  value: number
  color: 'sanity' | 'fortitude' | 'harmony'
  icon: string
}

const colorMap = {
  sanity: {
    track: 'bg-[#2a1f4a]',
    fill: 'bg-[#7b68ee]',
    fillLow: 'bg-[#8b1a1a]',
    glow: 'shadow-[0_0_8px_rgba(123,104,238,0.6)]',
    glowLow: 'shadow-[0_0_8px_rgba(139,26,26,0.8)]',
    label: 'text-[#b0a0f0]',
  },
  fortitude: {
    track: 'bg-[#3a2010]',
    fill: 'bg-[#e07b39]',
    fillLow: 'bg-[#8b1a1a]',
    glow: 'shadow-[0_0_8px_rgba(224,123,57,0.6)]',
    glowLow: 'shadow-[0_0_8px_rgba(139,26,26,0.8)]',
    label: 'text-[#f0a060]',
  },
  harmony: {
    track: 'bg-[#1a3020]',
    fill: 'bg-[#5aab6e]',
    fillLow: 'bg-[#8b1a1a]',
    glow: 'shadow-[0_0_8px_rgba(90,171,110,0.6)]',
    glowLow: 'shadow-[0_0_8px_rgba(139,26,26,0.8)]',
    label: 'text-[#80d080]',
  },
}

export default function StatBar({ label, value, color, icon }: StatBarProps) {
  const barRef = useRef<HTMLDivElement>(null)
  const isLow = value < 30
  const isCritical = value < 15
  const c = colorMap[color]

  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.width = `${Math.max(0, Math.min(100, value))}%`
    }
  }, [value])

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span
            className={`font-medieval text-sm tracking-widest uppercase ${c.label}`}
            style={{ fontFamily: 'var(--font-medieval)' }}
          >
            {label}
          </span>
        </div>
        <span
          className={`font-medieval text-sm font-bold ${isLow ? 'text-[#cc4444]' : 'text-[#d4a017]'} ${isCritical ? 'animate-pulse' : ''}`}
          style={{ fontFamily: 'var(--font-medieval)' }}
        >
          {Math.round(value)}
          <span className="text-xs text-[#8b7355]">/100</span>
        </span>
      </div>

      {/* Track */}
      <div
        className={`relative h-4 rounded-full ${c.track} border border-[#6b3a2a]/50 overflow-hidden`}
      >
        {/* Fill */}
        <div
          ref={barRef}
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isLow ? c.fillLow : c.fill
          } ${isLow ? c.glowLow : c.glow} ${isCritical ? 'animate-pulse' : ''}`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
        {/* Notches */}
        {[25, 50, 75].map((pct) => (
          <div
            key={pct}
            className="absolute top-0 bottom-0 w-px bg-[#6b3a2a]/40"
            style={{ left: `${pct}%` }}
          />
        ))}
      </div>

      {isLow && (
        <p className="text-[10px] text-[#cc4444] italic animate-pulse">
          {isCritical ? '⚠ Critical — the realm suffers!' : '⚠ Waning…'}
        </p>
      )}
    </div>
  )
}
