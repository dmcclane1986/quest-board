import { NextResponse } from 'next/server'
import { fetchCalendarEvents } from '@/lib/google-calendar'
import type { CalendarEvent } from '@/lib/google-calendar'

export const dynamic = 'force-dynamic'

export async function GET(): Promise<NextResponse<{ events: CalendarEvent[] } | { events: CalendarEvent[]; error: string }>> {
  try {
    const events = await fetchCalendarEvents()
    return NextResponse.json({ events })
  } catch (err) {
    console.error('[calendar] Failed to fetch events:', err)
    return NextResponse.json(
      { events: [], error: err instanceof Error ? err.message : String(err) },
      { status: 200 } // Return 200 so the UI always gets a usable response
    )
  }
}
