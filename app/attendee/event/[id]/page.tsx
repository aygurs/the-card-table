import { eventStatus, formatDate } from '@/lib/tickets'
import PageHero from '@/components/ui/PageHero'
import StatCard from '@/components/ui/StatCard'
import { notFound } from 'next/navigation'
import { getDb } from '@/lib/db'
import BookingForm from '@/components/BookingForm'
import type { Event } from '@/lib/types'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

// Fetches the event server-side and passes it to the interactive BookingForm
export default async function AttendeeEventPage({ params }: Props) {
  const { id } = await params
  const db = await getDb()

  const event = await db.get<Event>('SELECT * FROM events WHERE event_id = ? AND is_published = 1', [id])

  if (!event) {
    notFound()
  }

  return (
    <main id="main-content" className="form-shell">
      {/* Static event information rendered on the server */}
      <PageHero
        title={event.event_name}
        description={<strong>Organised by {event.event_manager_name}</strong>}
      >
        <div className="dashboard-stats">
          <StatCard value={formatDate(event.date_of_event)} label="Event date" />
          <StatCard value={eventStatus(event).label} label="Ticket booking" />
          <StatCard value={event.event_location} label="Location" />
        </div>
      </PageHero>

      <section className="page-section">
        <h2>About this event</h2>
        <div className="field-panel">
          <p>
            <strong>Description:</strong> {event.event_description}
          </p>
          <p>
            <strong>Date Published:</strong> {formatDate(event.date_published)}
          </p>
          <p>
            <strong>Location:</strong> {event.event_location}
          </p>
          <p>
            <strong>Date of Event:</strong> {formatDate(event.date_of_event)}
          </p>
        </div>
      </section>

      {/* Interactive booking form (Client Component) */}
      <BookingForm event={event} />
    </main>
  )
}
