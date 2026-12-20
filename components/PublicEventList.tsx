import Image from 'next/image'
import tournamentImage from '@/public/media/tournament.webp'
import Link from 'next/link'
import type { Event } from '@/lib/types'
import { eventStatus, formatDate, ticketsLeft, TICKET_TYPES } from '@/lib/tickets'

type Props = { events: Event[]; filtered?: boolean }

export default function PublicEventList({ events, filtered = false }: Props) {
  if (!events.length) {
    return (
      <div className="empty-state">
        <h3>{filtered ? 'No matching events.' : 'No events available right now.'}</h3>
        <p>
          {filtered
            ? 'Try a different event name or location.'
            : 'Check back later for new tournaments and trading card meetups.'}
        </p>
        {filtered && (
          <Link className="text-link" href="/attendee/home">
            Clear search
          </Link>
        )}
      </div>
    )
  }

  return (
    <ul className="public-event-list">
      {events.map((event) => {
        const status = eventStatus(event)
        const remaining = TICKET_TYPES.reduce((sum, { key }) => sum + Math.max(0, ticketsLeft(event, key)), 0)
        return (
          <li key={event.event_id} className="public-event">
            <div className="public-event-image">
              <Image src={tournamentImage} alt="" fill sizes="(max-width: 600px) 100vw, 240px" />
            </div>
            <time className="public-event-date" dateTime={event.date_of_event}>
              {formatDate(event.date_of_event)}
            </time>
            <div className="public-event-details">
              <h3>
                <Link href={`/attendee/event/${event.event_id}`}>{event.event_name}</Link>
              </h3>
              <p>{event.event_location}</p>
              <p className={`event-status ${status.style}`}>
                {remaining > 0
                  ? `${remaining} ${remaining === 1 ? 'place' : 'places'} available`
                  : status.label}
              </p>
            </div>
            <Link
              className="text-link public-event-link"
              href={`/attendee/event/${event.event_id}`}
              aria-label={`View event: ${event.event_name}`}
            >
              View event <span aria-hidden="true">→</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
