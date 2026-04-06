'use client'

import { useState } from 'react'
import type { Bounty } from '@/lib/supabase/types'

type KnownCategory = 'Sanity' | 'Fortitude' | 'Harmony'
function isKnownCategory(cat: string): cat is KnownCategory {
  return cat === 'Sanity' || cat === 'Fortitude' || cat === 'Harmony'
}
import BountyModal from './BountyModal'

interface BountyBoardProps {
  bounties: Bounty[]
  activeProfileId: string | null
  onBountyCompleted: (bountyId: string) => void
}

const categoryConfig = {
  Sanity: {
    icon: '🔮',
    color: 'border-[#7b68ee]',
    headerBg: 'bg-[#7b68ee]/15',
    headerText: 'text-[#b0a0f0]',
    badge: 'bg-[#7b68ee]/20 text-[#b0a0f0] border-[#7b68ee]/40',
    empty: 'The mind is at peace — no quests await.',
  },
  Fortitude: {
    icon: '⚔️',
    color: 'border-[#e07b39]',
    headerBg: 'bg-[#e07b39]/15',
    headerText: 'text-[#f0a060]',
    badge: 'bg-[#e07b39]/20 text-[#f0a060] border-[#e07b39]/40',
    empty: 'The body rests — no labors remain.',
  },
  Harmony: {
    icon: '☮️',
    color: 'border-[#5aab6e]',
    headerBg: 'bg-[#5aab6e]/15',
    headerText: 'text-[#80d080]',
    badge: 'bg-[#5aab6e]/20 text-[#80d080] border-[#5aab6e]/40',
    empty: 'Balance reigns — the household is whole.',
  },
}

function BountyCard({
  bounty,
  onSelect,
}: {
  bounty: Bounty
  onSelect: (b: Bounty) => void
}) {
  const cat = isKnownCategory(bounty.category) ? bounty.category : 'Sanity'
  const cfg = categoryConfig[cat]
  const isExpired = bounty.expires_at ? new Date(bounty.expires_at) < new Date() : false

  return (
    <button
      onClick={() => !bounty.is_completed && !isExpired && onSelect(bounty)}
      disabled={bounty.is_completed || isExpired}
      className={`w-full text-left rounded-lg border-2 ${cfg.color} transition-all duration-200 overflow-hidden
        ${bounty.is_completed ? 'opacity-50 cursor-default' : isExpired ? 'opacity-30 cursor-default' : 'hover:scale-[1.02] hover:shadow-lg hover:shadow-black/30 cursor-pointer active:scale-[0.98]'}
      `}
      style={{
        background: 'linear-gradient(135deg, rgba(45,30,15,0.9) 0%, rgba(30,18,8,0.95) 100%)',
      }}
    >
      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <p
            className={`font-medieval text-sm leading-tight ${bounty.is_completed ? 'line-through text-[#8b7355]' : 'text-[#f5e6c8]'}`}
            style={{ fontFamily: 'var(--font-medieval)' }}
          >
            {bounty.title}
          </p>
          {bounty.is_encounter && !bounty.is_completed && !isExpired && (
            <span className="shrink-0 rounded-full bg-[#8b1a1a] px-1.5 py-0.5 text-[9px] text-[#f5e6c8] uppercase tracking-wider">
              ⚡
            </span>
          )}
          {bounty.is_completed && (
            <span className="shrink-0 text-[#5aab6e] text-sm">✓</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className={`text-xs border rounded px-1.5 py-0.5 ${cfg.badge}`}>
            {cfg.icon} {bounty.category}
          </span>
          <span className="text-xs text-[#d4a017]">⚜ {bounty.gold_reward}g</span>
          <span className="text-xs text-[#7b68ee]">✨ {bounty.xp_reward}xp</span>
        </div>
      </div>
    </button>
  )
}

export default function BountyBoard({
  bounties,
  activeProfileId,
  onBountyCompleted,
}: BountyBoardProps) {
  const [selectedBounty, setSelectedBounty] = useState<Bounty | null>(null)
  const [showCompleted, setShowCompleted] = useState(false)

  const activeBounties = bounties.filter((b) => !b.is_completed)
  const completedBounties = bounties.filter((b) => b.is_completed)

  const categories: KnownCategory[] = ['Sanity', 'Fortitude', 'Harmony']

  return (
    <>
      <div className="space-y-4">
        {categories.map((cat) => {
          const cfg = categoryConfig[cat]
          const catBounties = activeBounties.filter((b) => b.category === cat)

          return (
            <div
              key={cat}
              className={`rounded-xl border-2 ${cfg.color} overflow-hidden`}
              style={{
                background: 'linear-gradient(135deg, rgba(35,22,10,0.95) 0%, rgba(25,15,5,0.98) 100%)',
              }}
            >
              {/* Column header */}
              <div className={`${cfg.headerBg} px-4 py-2.5 border-b-2 ${cfg.color}`}>
                <h3
                  className={`font-medieval text-sm tracking-widest uppercase ${cfg.headerText} flex items-center gap-2`}
                  style={{ fontFamily: 'var(--font-medieval)' }}
                >
                  <span>{cfg.icon}</span>
                  {cat}
                  <span
                    className={`ml-auto rounded-full border px-2 py-0.5 text-xs ${cfg.badge}`}
                  >
                    {catBounties.length}
                  </span>
                </h3>
              </div>

              <div className="p-3 space-y-2">
                {catBounties.length === 0 ? (
                  <p className="text-center text-xs text-[#8b7355] italic py-3">{cfg.empty}</p>
                ) : (
                  catBounties.map((b) => (
                    <BountyCard key={b.id} bounty={b} onSelect={setSelectedBounty} />
                  ))
                )}
              </div>
            </div>
          )
        })}

        {/* Completed section toggle */}
        {completedBounties.length > 0 && (
          <div>
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className="w-full text-xs text-[#8b7355] hover:text-[#d4a017] transition-colors flex items-center justify-center gap-2 py-2"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              <span>{showCompleted ? '▲' : '▼'}</span>
              {showCompleted ? 'Hide' : 'Show'} Completed ({completedBounties.length})
            </button>
            {showCompleted && (
              <div className="space-y-2 mt-2">
                {completedBounties.map((b) => (
                  <BountyCard key={b.id} bounty={b} onSelect={setSelectedBounty} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedBounty && (
        <BountyModal
          bounty={selectedBounty}
          activeProfileId={activeProfileId}
          onClose={() => setSelectedBounty(null)}
          onCompleted={(id) => {
            onBountyCompleted(id)
            setSelectedBounty(null)
          }}
        />
      )}
    </>
  )
}
