'use client'

import { useEffect, useState } from 'react'
import { differenceInSeconds, formatDuration, intervalToDuration } from 'date-fns'
import type { MarketState } from '@/lib/supabase/types'

interface MarketBannerProps {
  market: MarketState | null
}

function formatCountdown(seconds: number): string {
  if (seconds <= 0) return 'Closing…'
  const duration = intervalToDuration({ start: 0, end: seconds * 1000 })
  return formatDuration(duration, { format: ['hours', 'minutes', 'seconds'] })
}

export default function MarketBanner({ market }: MarketBannerProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(0)

  useEffect(() => {
    if (!market?.is_active || !market.closes_at) {
      setSecondsLeft(0)
      return
    }

    const update = () => {
      const secs = differenceInSeconds(new Date(market.closes_at!), new Date())
      setSecondsLeft(Math.max(0, secs))
    }

    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [market])

  if (!market?.is_active) return null

  const isBlack = market.market_type === 'Black'

  return (
    <div
      className={`relative overflow-hidden rounded-lg border-2 px-4 py-3 ${
        isBlack
          ? 'border-[#8b1a1a] bg-[#1a0808] market-black-glow'
          : 'border-[#d4a017] bg-[#1a1400] market-glow'
      }`}
    >
      {/* Background shimmer */}
      <div
        className={`absolute inset-0 opacity-10 ${isBlack ? 'bg-[#8b1a1a]' : 'bg-[#d4a017]'}`}
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            rgba(255,255,255,0.05) 10px,
            rgba(255,255,255,0.05) 20px
          )`,
        }}
      />

      <div className="relative flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{isBlack ? '🗡️' : '🛒'}</span>
          <div>
            <p
              className={`font-medieval text-base tracking-wider ${
                isBlack ? 'text-[#cc4444]' : 'text-[#d4a017]'
              }`}
              style={{ fontFamily: 'var(--font-medieval)' }}
            >
              {isBlack ? 'The Black Market lurks in shadow!' : 'A Merchant has arrived in town!'}
            </p>
            <p className="text-xs text-[#8b7355] italic">
              {isBlack
                ? 'Rare and forbidden wares are available — at a price.'
                : 'Quality goods and fair trades await the bold.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8b7355]">Departs in:</span>
          <span
            className={`font-medieval text-sm font-bold tabular-nums ${
              isBlack ? 'text-[#cc4444]' : 'text-[#d4a017]'
            }`}
            style={{ fontFamily: 'var(--font-medieval)' }}
          >
            {formatCountdown(secondsLeft)}
          </span>
        </div>
      </div>
    </div>
  )
}
