import 'server-only'
import { getDb, queryAll, type Queryable } from './db'
import { today } from './tickets'
import type { Event, EventWithOrganiser } from './types'
import type { InArgs } from '@libsql/client'

type EventSearch = { q?: string; location?: string }
type EventRow = Event & { current_manager_name: string; event_manager_desc: string }

export function searchTerm(value: string | string[] | undefined) {
  return typeof value === 'string' ? value.trim().slice(0, 120) : ''
}

// Read the current profile, not the legacy name stored when the event was created.
async function queryEvents(db: Queryable, clause: string, args: InArgs): Promise<EventWithOrganiser[]> {
  const rows = await queryAll<EventRow>(
    db,
    `SELECT e.*, o.event_manager_name AS current_manager_name, o.event_manager_desc
     FROM events e JOIN organisers o ON o.organiser_id = e.organiser_id
     ${clause}`,
    args,
  )
  return rows.map(({ current_manager_name, ...event }) => ({
    ...event,
    event_manager_name: current_manager_name,
  }))
}

/** Search only published, upcoming events. instr treats wildcard characters literally. */
export async function findUpcomingEvents({ q = '', location = '' }: EventSearch = {}, limit = -1) {
  return queryEvents(
    getDb(),
    `WHERE e.is_published = 1 AND e.date_of_event >= ?
       AND (? = '' OR instr(lower(e.event_name), lower(?)) > 0
         OR instr(lower(e.event_description), lower(?)) > 0
         OR instr(lower(o.event_manager_name), lower(?)) > 0)
       AND (? = '' OR instr(lower(e.event_location), lower(?)) > 0)
     ORDER BY e.date_of_event ASC, e.event_id ASC
     LIMIT ?`,
    [today(), q, q, q, q, location, location, limit],
  )
}

export async function findPublishedEvent(eventId: string | number, db: Queryable = getDb()) {
  if (!/^\d+$/.test(String(eventId))) return undefined
  const [event] = await queryEvents(db, 'WHERE e.event_id = ? AND e.is_published = 1', [eventId])
  return event
}

export async function findOwnedEvent(eventId: string | number, organiserId: number, db: Queryable = getDb()) {
  if (!/^\d+$/.test(String(eventId))) return undefined
  const [event] = await queryEvents(db, 'WHERE e.event_id = ? AND e.organiser_id = ?', [eventId, organiserId])
  return event
}

export async function findOrganiserEvents(organiserId: number) {
  return queryEvents(getDb(), 'WHERE e.organiser_id = ? ORDER BY e.date_of_event ASC, e.event_id ASC', [
    organiserId,
  ])
}
