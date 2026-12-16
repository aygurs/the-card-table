import type { Event } from './types'

export const TICKET_TYPES = [
  { key: 'adult', label: 'Adult' },
  { key: 'senior', label: 'Senior' },
  { key: 'child', label: 'Child' },
  { key: 'student', label: 'Student' },
  { key: 'disabled', label: 'Disabled' },
] as const

export function ticketsLeft(event: Event, key: (typeof TICKET_TYPES)[number]['key']) {
  return event[`${key}_qty`] - event[`${key}_sold`]
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(price)
}

export function formatDate(date: string | null) {
  if (!date) return 'Not yet'
  const parsed = new Date(date + 'T00:00:00')
  return Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(parsed)
}

export function today() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const get = (type: string) => parts.find((part) => part.type === type)?.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

export function eventStatus(event: Event) {
  if (!event.is_published) return { label: 'Draft', style: 'draft' }
  if (event.date_of_event < today()) return { label: 'Completed', style: 'closed' }
  if (TICKET_TYPES.every(({ key }) => ticketsLeft(event, key) <= 0))
    return { label: 'Sold out', style: 'closed' }
  return { label: 'Open', style: 'live' }
}
