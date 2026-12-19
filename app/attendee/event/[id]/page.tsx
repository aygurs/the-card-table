import type { Metadata } from 'next'
import { cache } from 'react'
import { canonical } from '@/lib/site'
import { eventStatus, formatDate } from '@/lib/tickets'
import PageHero from '@/components/ui/PageHero'
import StatCard from '@/components/ui/StatCard'
import { notFound } from 'next/navigation'
import { getDb, queryOne } from '@/lib/db'
import BookingForm from '@/components/BookingForm'
import type { Event } from '@/lib/types'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

const findEvent = cache((id: string) => {
  if (!/^\d+$/.test(id)) return Promise.resolve(undefined)
  return queryOne<Event>(getDb(), 'SELECT * FROM events WHERE event_id = ? AND is_published = 1', [id])
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const event = await findEvent(id)
  if (!event) return { title: 'Event not found', robots: { index: false, follow: false } }
  return {
    title: event.event_name,
    description: event.event_description.slice(0, 160),
    alternates: { canonical: canonical(`/attendee/event/${event.event_id}`) },
    // Public demo submissions should not become search-engine landing pages.
    robots: { index: false, follow: true },
  }
}

// Fetches the event server-side and passes it to the interactive BookingForm
export default async function AttendeeEventPage({ params }: Props) {
  const { id } = await params
  const event = await findEvent(id)

  if (!event) {
    notFound()
  }

  return (
    <main id="main-content" tabIndex={-1} className="form-shell">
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
            <strong>Date published:</strong> {formatDate(event.date_published)}
          </p>
        </div>
      </section>

      {/* Interactive booking form (Client Component) */}
      <BookingForm event={event} />
    </main>
  )
}
