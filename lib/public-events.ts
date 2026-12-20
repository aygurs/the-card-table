import 'server-only'
import { getDb, queryAll } from './db'
import { today } from './tickets'
import type { Event } from './types'

export type EventSearch = { q?: string; location?: string }

export function searchTerm(value: string | string[] | undefined) {
  return typeof value === 'string' ? value.trim().slice(0, 120) : ''
}

/** Search only published, upcoming events. instr treats wildcard characters literally. */
export async function findUpcomingEvents({ q = '', location = '' }: EventSearch = {}, limit = -1) {
  return queryAll<Event>(
    getDb(),
    `SELECT * FROM events
     WHERE is_published = 1 AND date_of_event >= ?
       AND (? = '' OR instr(lower(event_name), lower(?)) > 0
         OR instr(lower(event_description), lower(?)) > 0
         OR instr(lower(event_manager_name), lower(?)) > 0)
       AND (? = '' OR instr(lower(event_location), lower(?)) > 0)
     ORDER BY date_of_event ASC, event_id ASC
     LIMIT ?`,
    [today(), q, q, q, q, location, location, limit],
  )
}
