import 'server-only'
import { getDb, queryOne } from './db'

export function findOrganiserProfile(organiserId: number) {
  return queryOne<{ username: string; event_manager_name: string; event_manager_desc: string }>(
    getDb(),
    'SELECT username, event_manager_name, event_manager_desc FROM organisers WHERE organiser_id = ?',
    [organiserId],
  )
}
