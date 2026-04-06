'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Bounty } from '@/lib/supabase/types'

interface BountyModalProps {
  bounty: Bounty
  activeProfileId: string | null
  onClose: () => void
  onCompleted: (bountyId: string) => void
}

const categoryIcon: Record<string, string> = {
  Sanity: '🔮',
  Fortitude: '⚔️',
  Harmony: '☮️',
  default: '📜',
}

const categoryColor: Record<string, string> = {
  Sanity: 'text-[#b0a0f0]',
  Fortitude: 'text-[#f0a060]',
  Harmony: 'text-[#80d080]',
  default: 'text-[#d4a017]',
}

export default function BountyModal({
  bounty,
  activeProfileId,
  onClose,
  onCompleted,
}: BountyModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const isPaused =
    bounty.pause_until ? new Date(bounty.pause_until) > new Date() : false
  const isExpired =
    bounty.expires_at ? new Date(bounty.expires_at) < new Date() : false

  async function handleComplete() {
    if (!activeProfileId) {
      setError('Select an adventurer first!')
      return
    }
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: rpcError } = await supabase.rpc('complete_bounty', {
      p_bounty_id: bounty.id,
      p_profile_id: activeProfileId,
    })

    setLoading(false)
    if (rpcError) {
      setError(rpcError.message)
    } else {
      setSuccess(true)
      setTimeout(() => {
        onCompleted(bounty.id)
        onClose()
      }, 1200)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      onClick={onClose}
    >
      <div
        className="parchment relative max-w-md w-full rounded-2xl border-4 border-[#d4a017] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundImage: `
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E"),
            linear-gradient(135deg, #f5e6c8 0%, #ead8b0 50%, #f0e0c0 100%)
          `,
        }}
      >
        {/* Decorative corner ornaments */}
        <div className="absolute top-2 left-2 text-[#d4a017] text-sm opacity-60">❧</div>
        <div className="absolute top-2 right-2 text-[#d4a017] text-sm opacity-60">❧</div>
        <div className="absolute bottom-2 left-2 text-[#d4a017] text-sm opacity-60 rotate-180">❧</div>
        <div className="absolute bottom-2 right-2 text-[#d4a017] text-sm opacity-60 rotate-180">❧</div>

        <div className="p-6">
          {/* Header */}
          <div className="text-center mb-4">
            <div className="text-4xl mb-1">{categoryIcon[bounty.category] ?? categoryIcon.default}</div>
            <span
              className={`text-xs tracking-widest uppercase font-medieval ${categoryColor[bounty.category] ?? categoryColor.default}`}
              style={{ fontFamily: 'var(--font-medieval)' }}
            >
              {bounty.category} Quest
            </span>
            {bounty.is_encounter && (
              <span className="ml-2 inline-block rounded-full bg-[#8b1a1a] px-2 py-0.5 text-[10px] text-[#f5e6c8] tracking-wider uppercase">
                ⚡ Encounter
              </span>
            )}
          </div>

          {/* Divider */}
          <div className="divider-rune mb-4">
            <span className="text-[#d4a017] text-xs">✦</span>
          </div>

          {/* Title */}
          <h2
            className="text-center text-xl text-[#2c1810] mb-3 leading-tight"
            style={{ fontFamily: 'var(--font-medieval)' }}
          >
            {bounty.title}
          </h2>

          {/* Description */}
          {bounty.description && (
            <p
              className="text-center text-sm text-[#6b3a2a] italic mb-5 leading-relaxed"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              &ldquo;{bounty.description}&rdquo;
            </p>
          )}

          {/* Rewards */}
          <div className="flex justify-center gap-6 mb-5">
            <div className="text-center">
              <p className="text-xs text-[#8b7355] uppercase tracking-wider">Gold</p>
              <p
                className="text-xl text-[#d4a017] font-bold"
                style={{ fontFamily: 'var(--font-medieval)' }}
              >
                {bounty.gold_reward}
              </p>
            </div>
            <div className="w-px bg-[#d4a017]/30" />
            <div className="text-center">
              <p className="text-xs text-[#8b7355] uppercase tracking-wider">Experience</p>
              <p
                className="text-xl text-[#7b68ee] font-bold"
                style={{ fontFamily: 'var(--font-medieval)' }}
              >
                {bounty.xp_reward}
              </p>
            </div>
          </div>

          {/* Status warnings */}
          {isPaused && (
            <div className="mb-4 rounded-lg bg-[#7b68ee]/20 border border-[#7b68ee]/40 px-3 py-2 text-center">
              <p className="text-xs text-[#7b68ee] italic">
                ✨ This stat is shielded from decay until the pause lifts.
              </p>
            </div>
          )}
          {isExpired && (
            <div className="mb-4 rounded-lg bg-[#8b1a1a]/20 border border-[#8b1a1a]/40 px-3 py-2 text-center">
              <p className="text-xs text-[#cc4444] italic">⚠ This encounter has expired.</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-lg bg-[#8b1a1a]/20 border border-[#8b1a1a]/40 px-3 py-2 text-center">
              <p className="text-xs text-[#cc4444]">{error}</p>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="mb-4 rounded-lg bg-[#2d5a27]/20 border border-[#5aab6e]/40 px-3 py-2 text-center">
              <p className="text-sm text-[#5aab6e] font-semibold">
                ✓ Quest Complete! Rewards claimed!
              </p>
            </div>
          )}

          {/* Actions */}
          {!bounty.is_completed && !isExpired && !success && (
            <button
              onClick={handleComplete}
              disabled={loading || !activeProfileId}
              className="w-full rounded-lg bg-[#d4a017] hover:bg-[#f0c040] disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 text-[#2c1810] font-bold transition-colors shadow-md"
              style={{ fontFamily: 'var(--font-medieval)' }}
            >
              {loading ? 'Claiming…' : '⚔ Complete Quest'}
            </button>
          )}

          {bounty.is_completed && !success && (
            <div className="text-center text-sm text-[#5aab6e] italic">
              ✓ This quest has already been completed.
            </div>
          )}

          <button
            onClick={onClose}
            className="mt-3 w-full rounded-lg border border-[#8b7355] px-4 py-2 text-sm text-[#8b7355] hover:text-[#6b3a2a] hover:border-[#6b3a2a] transition-colors"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            Close Scroll
          </button>
        </div>
      </div>
    </div>
  )
}
