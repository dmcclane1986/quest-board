'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Bounty, HouseStats, MarketState, Profile } from '@/lib/supabase/types'
import type { CalendarEvent } from '@/lib/google-calendar'
import StatBar from './StatBar'
import HouseVisual from './HouseVisual'
import BountyBoard from './BountyBoard'
import MarketBanner from './MarketBanner'
import CharacterSwitcher from './CharacterSwitcher'
import TownCrierLedger from './TownCrierLedger'

interface GuildHallClientProps {
  initialProfiles: Profile[]
  initialBounties: Bounty[]
  initialStats: HouseStats
  initialMarket: MarketState
  initialCalendarEvents: CalendarEvent[]
}

export default function GuildHallClient({
  initialProfiles,
  initialBounties,
  initialStats,
  initialMarket,
  initialCalendarEvents,
}: GuildHallClientProps) {
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles)
  const [bounties, setBounties] = useState<Bounty[]>(initialBounties)
  const [stats, setStats] = useState<HouseStats>(initialStats)
  const [market, setMarket] = useState<MarketState>(initialMarket)
  const [activeProfileId, setActiveProfileId] = useState<string | null>(
    initialProfiles[0]?.id ?? null
  )
  const [encounterLoading, setEncounterLoading] = useState(false)
  const [encounterMsg, setEncounterMsg] = useState<string | null>(null)
  const supabase = createClient()
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  useEffect(() => {
    const channel = supabase
      .channel('guild-hall-live')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'house_stats', filter: 'id=eq.1' },
        (payload) => {
          setStats(payload.new as HouseStats)
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'market_state', filter: 'id=eq.1' },
        (payload) => {
          setMarket(payload.new as MarketState)
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bounties' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setBounties((prev) => [payload.new as Bounty, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setBounties((prev) =>
              prev.map((b) => (b.id === (payload.new as Bounty).id ? (payload.new as Bounty) : b))
            )
          } else if (payload.eventType === 'DELETE') {
            setBounties((prev) => prev.filter((b) => b.id !== (payload.old as Bounty).id))
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            setProfiles((prev) =>
              prev.map((p) => (p.id === (payload.new as Profile).id ? (payload.new as Profile) : p))
            )
          }
        }
      )
      .subscribe()

    channelRef.current = channel
    return () => {
      supabase.removeChannel(channel)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function triggerEncounter() {
    setEncounterLoading(true)
    setEncounterMsg(null)
    try {
      const res = await fetch('/api/trigger-encounter', { method: 'POST' })
      const data = await res.json()
      if (data.error) {
        setEncounterMsg(`⚠ ${data.error}`)
      } else {
        setEncounterMsg(`⚡ Encounter summoned: "${data.bounty.title}"!`)
        setTimeout(() => setEncounterMsg(null), 5000)
      }
    } catch {
      setEncounterMsg('⚠ The ritual failed. Try again.')
    } finally {
      setEncounterLoading(false)
    }
  }

  function handleBountyCompleted(bountyId: string) {
    setBounties((prev) =>
      prev.map((b) => (b.id === bountyId ? { ...b, is_completed: true } : b))
    )
  }

  const avgStat = (stats.current_sanity + stats.current_fortitude + stats.current_harmony) / 3

  return (
    <div className="min-h-screen">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 border-b-2 border-[#6b3a2a]"
        style={{
          background: 'linear-gradient(to bottom, rgba(28,14,8,0.98), rgba(44,24,16,0.95))',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4">
          {/* Title */}
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏰</span>
            <div>
              <h1
                className="text-lg leading-none text-[#d4a017] tracking-wide"
                style={{ fontFamily: 'var(--font-medieval)' }}
              >
                House of Lore
              </h1>
              <p className="text-[10px] text-[#8b7355] tracking-widest uppercase">
                & Bounties
              </p>
            </div>
          </div>

          {/* Health indicator */}
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span className="text-[#8b7355] text-xs">Realm Health</span>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={`h-2.5 w-2.5 rounded-full transition-colors duration-500 ${
                    i < Math.ceil(avgStat / 20)
                      ? avgStat > 60 ? 'bg-[#5aab6e]' : avgStat > 30 ? 'bg-[#d4a017]' : 'bg-[#8b1a1a]'
                      : 'bg-[#3a2010]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Character switcher */}
          <CharacterSwitcher
            profiles={profiles}
            activeProfileId={activeProfileId}
            onSwitch={setActiveProfileId}
          />
        </div>
      </header>

      {/* ── Market Banner ──────────────────────────────────────────────── */}
      {market.is_active && (
        <div className="mx-auto max-w-7xl px-4 pt-4">
          <MarketBanner market={market} />
        </div>
      )}

      {/* ── Main Layout ────────────────────────────────────────────────── */}
      <main className="mx-auto max-w-7xl px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left: House + Stats ────────────────────────────────────── */}
        <aside className="lg:col-span-1 space-y-6">
          {/* House visual */}
          <div
            className="rounded-2xl border-2 border-[#6b3a2a] p-5 flex flex-col items-center gap-4"
            style={{
              background: 'linear-gradient(135deg, rgba(35,22,10,0.9), rgba(20,12,4,0.95))',
            }}
          >
            <div className="divider-rune w-full">
              <span
                className="text-xs tracking-widest uppercase text-[#8b7355]"
                style={{ fontFamily: 'var(--font-medieval)' }}
              >
                The Household
              </span>
            </div>
            <HouseVisual
              sanity={stats.current_sanity}
              fortitude={stats.current_fortitude}
              harmony={stats.current_harmony}
            />
          </div>

          {/* Stats */}
          <div
            className="rounded-2xl border-2 border-[#6b3a2a] p-5 space-y-4"
            style={{
              background: 'linear-gradient(135deg, rgba(35,22,10,0.9), rgba(20,12,4,0.95))',
            }}
          >
            <div className="divider-rune">
              <span
                className="text-xs tracking-widest uppercase text-[#8b7355]"
                style={{ fontFamily: 'var(--font-medieval)' }}
              >
                Realm Vitals
              </span>
            </div>
            <StatBar label="Sanity" value={stats.current_sanity} color="sanity" icon="🔮" />
            <StatBar label="Fortitude" value={stats.current_fortitude} color="fortitude" icon="⚔️" />
            <StatBar label="Harmony" value={stats.current_harmony} color="harmony" icon="☮️" />
          </div>

          {/* Trigger Random Encounter */}
          <div
            className="rounded-2xl border-2 border-[#8b1a1a] p-5"
            style={{
              background: 'linear-gradient(135deg, rgba(35,10,10,0.9), rgba(20,5,5,0.95))',
            }}
          >
            <div className="divider-rune mb-4" style={{ '--tw-gradient-from': '#8b1a1a' } as React.CSSProperties}>
              <span
                className="text-xs tracking-widest uppercase text-[#cc4444]"
                style={{ fontFamily: 'var(--font-medieval)' }}
              >
                Dark Rituals
              </span>
            </div>
            <button
              onClick={triggerEncounter}
              disabled={encounterLoading}
              className="btn-flicker w-full rounded-lg border-2 border-[#8b1a1a] bg-[#1a0808] hover:bg-[#2a0f0f] disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 text-[#cc4444] font-bold transition-colors"
              style={{ fontFamily: 'var(--font-medieval)' }}
            >
              {encounterLoading ? '⏳ Summoning…' : '🎲 Trigger Random Encounter'}
            </button>
            <p className="mt-2 text-[10px] text-[#8b7355] text-center italic">
              Summons a 2-hour bounty worth 1.5× Gold
            </p>
            {encounterMsg && (
              <p
                className={`mt-3 text-xs text-center ${
                  encounterMsg.startsWith('⚠') ? 'text-[#cc4444]' : 'text-[#d4a017]'
                }`}
              >
                {encounterMsg}
              </p>
            )}
          </div>

          {/* Town Crier's Ledger */}
          <TownCrierLedger initialEvents={initialCalendarEvents} />
        </aside>

        {/* ── Right: Bounty Board ────────────────────────────────────── */}
        <section className="lg:col-span-2">
          <div className="mb-5">
            <div className="divider-rune">
              <h2
                className="text-lg tracking-widest uppercase text-[#d4a017] flex items-center gap-2"
                style={{ fontFamily: 'var(--font-medieval)' }}
              >
                📜 The Bounty Board
              </h2>
            </div>
            <p className="mt-1 text-center text-xs text-[#8b7355] italic">
              Claim a quest to pause decay in its realm. Complete it to earn your reward.
            </p>
          </div>
          <BountyBoard
            bounties={bounties}
            activeProfileId={activeProfileId}
            onBountyCompleted={handleBountyCompleted}
          />
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className="mt-8 border-t border-[#6b3a2a]/40 py-4">
        <p className="text-center text-[10px] text-[#6b3a2a] tracking-widest uppercase">
          House of Lore & Bounties · Realm ticks every 5 minutes
        </p>
      </footer>
    </div>
  )
}
