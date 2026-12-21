import type { Event } from '@/lib/types'
import { eventStatus, formatDate } from '@/lib/tickets'
import { LinkButton } from './ui/Button'
import DeleteEventForm from './DeleteEventForm'
import PublishEventForm from './PublishEventForm'

export default function OrganiserEventCard({ event }: { event: Event }) {
  const status = eventStatus(event)
  return (
    <article className="event-card">
      <header>
        <div>
          <span className={`event-status ${status.style}`}>
            {status.label === 'Open' ? 'Published' : status.label}
          </span>
          <h3>{event.event_name}</h3>
          <p>Hosted by {event.event_manager_name}</p>
        </div>
      </header>
      <div className="event-meta-list">
        <p>
          <strong>Date:</strong> {formatDate(event.date_of_event)}
        </p>
        <p>
          <strong>Location:</strong> {event.event_location}
        </p>
        <p>
          <strong>Description:</strong> {event.event_description}
        </p>
        <p>
          <strong>Published:</strong> {formatDate(event.date_published)}
        </p>
        <p>
          <strong>Last modified:</strong> {formatDate(event.date_last_modified)}
        </p>
      </div>
      <footer className="event-card-actions">
        <div className="card-actions">
          <LinkButton
            href={`/organiser/event/${event.event_id}/edit`}
            variant="secondary"
            ariaLabel={`Edit ${event.event_name}`}
          >
            Edit
          </LinkButton>
          <LinkButton
            href={`/organiser/event/${event.event_id}/info`}
            variant="secondary"
            ariaLabel={`Info for ${event.event_name}`}
          >
            Info
          </LinkButton>
        </div>
        <div className="card-actions">
          {!event.is_published && <PublishEventForm eventId={event.event_id} />}
          {Boolean(event.is_published) && (
            <LinkButton href={`/attendee/event/${event.event_id}`}>View event</LinkButton>
          )}
          <DeleteEventForm eventId={event.event_id} />
        </div>
      </footer>
    </article>
  )
}
