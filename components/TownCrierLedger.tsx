'use client'

import { useEffect, useState } from 'react'
import type { CalendarEvent } from '@/lib/google-calendar'

interface TownCrierLedgerProps {
  initialEvents: CalendarEvent[]
}

function isEventActive(event: CalendarEvent, now: Date): boolean {
  if (event.isAllDay) return false
  const start = new Date(event.start)
  const end = new Date(event.end)
  return now >= start && now < end
}

function formatEventTime(event: CalendarEvent): string {
  if (event.isAllDay) {
    // Parse YYYY-MM-DD as a local date to avoid UTC-offset shift
    const [year, month, day] = event.start.split('-').map(Number)
    const d = new Date(year, month - 1, day)
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  }
  const d = new Date(event.start)
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

function formatEventDate(event: CalendarEvent): string {
  if (event.isAllDay) return ''
  const d = new Date(event.start)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  if (d.toDateString() === today.toDateString()) return ''
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export default function TownCrierLedger({ initialEvents }: TownCrierLedgerProps) {
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents)
  const [now, setNow] = useState<Date>(() => new Date())
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [configError, setConfigError] = useState<string | null>(
    // Show a hint if running with placeholder credentials
    initialEvents.length === 0 &&
    typeof window === 'undefined'
      ? null
      : null
  )

  // Tick every 60 seconds to update "active" highlights
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])

  // Re-fetch calendar events every 10 minutes
  useEffect(() => {
    const id = setInterval(async () => {
      setIsRefreshing(true)
      try {
        const res = await fetch('/api/calendar')
        const data = await res.json()
        if (data.events) setEvents(data.events)
        if (data.error) setConfigError(data.error)
      } catch {
        // Silently fail — keep showing existing events
      } finally {
        setIsRefreshing(false)
      }
    }, 10 * 60_000)
    return () => clearInterval(id)
  }, [])

  const isEmpty = events.length === 0

  return (
    <div
      className="rounded-2xl border-2 border-[#6b3a2a] overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(35,22,10,0.9), rgba(20,12,4,0.95))',
      }}
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="divider-rune">
          <span
            className="text-xs tracking-widest uppercase text-[#8b7355] flex items-center gap-1.5"
            style={{ fontFamily: 'var(--font-medieval)' }}
          >
            {isRefreshing ? (
              <span className="inline-block h-2 w-2 rounded-full bg-[#d4a017] animate-pulse" />
            ) : (
              <span className="text-[#d4a017]">📯</span>
            )}
            Town Crier's Ledger
          </span>
        </div>
      </div>

      {/* Events list */}
      <div className="px-4 pb-4 space-y-2">
        {configError && (
          <div className="rounded-lg border border-[#8b1a1a]/50 bg-[#8b1a1a]/10 px-3 py-2">
            <p className="text-[10px] text-[#cc4444] italic">
              ⚠ Calendar unavailable — check GOOGLE_SERVICE_ACCOUNT_JSON in .env.local
            </p>
          </div>
        )}

        {isEmpty && !configError && (
          <p className="text-center text-xs text-[#8b7355] italic py-3">
            The realm's schedule is clear. No proclamations today.
          </p>
        )}

        {events.map((event) => {
          const active = isEventActive(event, now)
          const time = formatEventTime(event)
          const dateBadge = formatEventDate(event)

          return (
            <div
              key={event.id}
              className={`relative rounded-lg border px-3 py-2.5 transition-all duration-500 ${
                active
                  ? 'border-[#d4a017] bg-[#d4a017]/10 shadow-[0_0_12px_rgba(212,160,23,0.5)]'
                  : 'border-[#6b3a2a]/40 bg-[#2c1810]/30'
              }`}
            >
              {active && (
                <div className="absolute -top-px left-3 right-3 h-px bg-[#d4a017] opacity-60 rounded-full" />
              )}

              <div className="flex items-start gap-2.5">
                {/* Time badge */}
                <div className="shrink-0 text-right min-w-[52px]">
                  {active ? (
                    <span
                      className="inline-block rounded bg-[#d4a017] px-1.5 py-0.5 text-[10px] font-bold text-[#2c1810] animate-pulse"
                      style={{ fontFamily: 'var(--font-medieval)' }}
                    >
                      NOW
                    </span>
                  ) : event.isAllDay ? (
                    <span className="text-[10px] text-[#8b7355] italic">All Day</span>
                  ) : (
                    <span
                      className="text-[11px] text-[#d4a017] tabular-nums"
                      style={{ fontFamily: 'var(--font-medieval)' }}
                    >
                      {time}
                    </span>
                  )}
                </div>

                {/* Event details */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm leading-snug truncate ${
                      active ? 'text-[#f5e6c8] font-semibold' : 'text-[#c8a87a]'
                    }`}
                    style={{ fontFamily: 'var(--font-body)' }}
                    title={event.summary}
                  >
                    {event.summary}
                  </p>
                  {dateBadge && (
                    <p className="text-[10px] text-[#8b7355] mt-0.5">{dateBadge}</p>
                  )}
                  {event.isAllDay && (
                    <p className="text-[10px] text-[#8b7355] mt-0.5">{time}</p>
                  )}
                </div>

                {/* Active arrow */}
                {active && (
                  <span className="shrink-0 text-[#d4a017] text-sm">→</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
