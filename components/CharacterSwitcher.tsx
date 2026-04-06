'use client'

import { useState, useRef, useEffect } from 'react'
import type { Profile } from '@/lib/supabase/types'

interface CharacterSwitcherProps {
  profiles: Profile[]
  activeProfileId: string | null
  onSwitch: (id: string) => void
}

function xpToLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 50)) + 1
}

export default function CharacterSwitcher({
  profiles,
  activeProfileId,
  onSwitch,
}: CharacterSwitcherProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const active = profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null
  const displayName = (p: Profile) => p.name ?? p.full_name ?? 'Adventurer'

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  if (!active) {
    return (
      <div className="parchment rounded-lg border border-[#8b7355] px-4 py-2 text-sm text-[#8b7355] italic">
        No adventurers registered
      </div>
    )
  }

  const level = xpToLevel(active.xp)

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="parchment flex items-center gap-3 rounded-lg border-2 border-[#d4a017] px-3 py-2 hover:bg-[#e8d5a3] transition-colors shadow-md"
      >
        <div className="relative">
          <div className="h-10 w-10 rounded-full border-2 border-[#d4a017] bg-[#6b3a2a] overflow-hidden flex items-center justify-center">
            {active.avatar_url ? (
              <img src={active.avatar_url} alt={displayName(active)} className="h-full w-full object-cover" />
            ) : (
              <span className="text-xl">
                {displayName(active).charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-[#d4a017] border border-[#2c1810] flex items-center justify-center">
            <span className="text-[9px] font-bold text-[#2c1810]">{level}</span>
          </div>
        </div>

        <div className="text-left">
          <p
            className="font-medieval text-sm text-[#2c1810] leading-none"
            style={{ fontFamily: 'var(--font-medieval)' }}
          >
            {displayName(active)}
          </p>
          <p className="text-xs text-[#8b7355]">
            ⚔ {active.gold}g &nbsp;✨ {active.xp}xp
          </p>
        </div>

        <svg
          className={`h-4 w-4 text-[#8b7355] transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-50 min-w-[200px] parchment rounded-lg border-2 border-[#d4a017] shadow-xl overflow-hidden">
          <div
            className="px-3 py-2 border-b border-[#d4a017]/30"
            style={{ fontFamily: 'var(--font-medieval)' }}
          >
            <p className="text-[10px] tracking-widest uppercase text-[#8b7355]">
              Switch Adventurer
            </p>
          </div>
          {profiles.map((p) => {
            const lvl = xpToLevel(p.xp)
            const isActive = p.id === activeProfileId
            return (
              <button
                key={p.id}
                onClick={() => {
                  onSwitch(p.id)
                  setOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 hover:bg-[#d4a017]/20 transition-colors ${
                  isActive ? 'bg-[#d4a017]/15' : ''
                }`}
              >
                <div className="relative">
                  <div className="h-8 w-8 rounded-full border border-[#d4a017] bg-[#6b3a2a] overflow-hidden flex items-center justify-center text-sm">
                    {p.avatar_url ? (
                      <img src={p.avatar_url} alt={displayName(p)} className="h-full w-full object-cover" />
                    ) : (
                      displayName(p).charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-[#d4a017] border border-[#2c1810] flex items-center justify-center">
                    <span className="text-[8px] font-bold text-[#2c1810]">{lvl}</span>
                  </div>
                </div>
                <div className="text-left flex-1">
                  <p
                    className="text-sm text-[#2c1810] font-semibold"
                    style={{ fontFamily: 'var(--font-medieval)' }}
                  >
                    {displayName(p)}
                  </p>
                  <p className="text-[10px] text-[#8b7355]">
                    {p.gold}g · {p.xp}xp
                  </p>
                </div>
                {isActive && (
                  <span className="text-[#d4a017] text-sm">✓</span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
