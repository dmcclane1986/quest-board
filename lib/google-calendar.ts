import { google } from 'googleapis'

export interface CalendarEvent {
  id: string
  summary: string
  start: string  // ISO datetime string, or YYYY-MM-DD for all-day events
  end: string
  isAllDay: boolean
}

/**
 * Fetches the next 10 upcoming events from the configured Google Calendar
 * using a Service Account for authentication.
 *
 * Requires these env vars:
 *   GOOGLE_CALENDAR_ID          — the calendar ID to query
 *   GOOGLE_SERVICE_ACCOUNT_JSON — full service account key JSON as a string
 */
export async function fetchCalendarEvents(): Promise<CalendarEvent[]> {
  const calendarId = process.env.GOOGLE_CALENDAR_ID
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON

  if (!calendarId || !serviceAccountJson) {
    throw new Error(
      'Missing GOOGLE_CALENDAR_ID or GOOGLE_SERVICE_ACCOUNT_JSON environment variables'
    )
  }

  let credentials: Record<string, unknown>
  try {
    credentials = JSON.parse(serviceAccountJson)
  } catch {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON')
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
  })

  const calendar = google.calendar({ version: 'v3', auth })

  const now = new Date().toISOString()

  const response = await calendar.events.list({
    calendarId,
    timeMin: now,
    maxResults: 10,
    singleEvents: true,
    orderBy: 'startTime',
  })

  const items = response.data.items ?? []

  return items.map((item): CalendarEvent => {
    const isAllDay = Boolean(item.start?.date && !item.start?.dateTime)
    return {
      id: item.id ?? crypto.randomUUID(),
      summary: item.summary ?? '(No title)',
      start: item.start?.dateTime ?? item.start?.date ?? now,
      end: item.end?.dateTime ?? item.end?.date ?? now,
      isAllDay,
    }
  })
}
