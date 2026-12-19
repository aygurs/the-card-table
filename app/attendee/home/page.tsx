import type { Metadata } from 'next'
import { canonical } from '@/lib/site'
import { getDb, queryAll } from '@/lib/db'
import type { Event } from '@/lib/types'
import { today } from '@/lib/tickets'
import EventCard from '@/components/EventCard'
import PageHero from '@/components/ui/PageHero'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Browse events',
  description: 'Browse upcoming trading card tournaments, trade nights and community meetups.',
  alternates: { canonical: canonical('/attendee/home') },
}

export default async function AttendeeHomePage() {
  const db = getDb()
  const events = await queryAll<Event>(
    db,
    'SELECT * FROM events WHERE is_published = 1 AND date_of_event >= ? ORDER BY date_of_event ASC',
    [today()],
  )
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero
        title="Browse upcoming card events."
        description="Find tournaments, trade nights and community meetups. Open an event to view details, check ticket availability and book your place."
      />
      <section className="section-toolbar">
        <div className="toolbar-copy">
          <div>
            <h2>Available events</h2>
          </div>
        </div>
      </section>
      <section className="event-grid" aria-label="Upcoming events">
        {events.length ? (
          events.map((event) => <EventCard key={event.event_id} event={event} />)
        ) : (
          <div className="empty-state">
            <h3>No events available right now.</h3>
            <p>Check back later for new tournaments and trading card meetups.</p>
          </div>
        )}
      </section>
    </main>
  )
}
