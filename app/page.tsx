import { createClient } from '@/lib/supabase/server'
import { fetchCalendarEvents } from '@/lib/google-calendar'
import GuildHallClient from '@/components/GuildHallClient'
import type { HouseStats, MarketState } from '@/lib/supabase/types'
import type { CalendarEvent } from '@/lib/google-calendar'

export const dynamic = 'force-dynamic'

export default async function GuildHallPage() {
  const supabase = await createClient()

  const [profilesResult, bountiesResult, statsResult, marketResult, calendarEvents] =
    await Promise.all([
      supabase.from('profiles').select('*').order('created_at'),
      supabase
        .from('bounties')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('house_stats').select('*').eq('id', 1).single(),
      supabase.from('market_state').select('*').eq('id', 1).single(),
      fetchCalendarEvents().catch((): CalendarEvent[] => []),
    ])

  const profiles = profilesResult.data ?? []
  const bounties = bountiesResult.data ?? []

  const stats: HouseStats = statsResult.data ?? {
    id: 1,
    current_sanity: 100,
    current_fortitude: 100,
    current_harmony: 100,
    last_decay_tick: new Date().toISOString(),
  }

  const market: MarketState = marketResult.data ?? {
    id: 1,
    market_type: 'Merchant',
    opens_at: null,
    closes_at: null,
    is_active: false,
  }

  return (
    <GuildHallClient
      initialProfiles={profiles}
      initialBounties={bounties}
      initialStats={stats}
      initialMarket={market}
      initialCalendarEvents={calendarEvents}
    />
  )
}
