import type { Metadata } from 'next'
import { TICKET_TYPES } from '@/lib/tickets'
import { findOrganiserEvents } from '@/lib/events'
import { findOrganiserProfile } from '@/lib/organisers'
import { notFound } from 'next/navigation'
import { requireOrganiserSession } from '@/lib/session'
import OrganiserEventCard from '@/components/OrganiserEventCard'
import PageHero from '@/components/ui/PageHero'
import StatCard from '@/components/ui/StatCard'
import { LinkButton } from '@/components/ui/Button'

export const metadata: Metadata = { title: 'Organiser dashboard' }

export default async function OrgHomePage() {
  const session = await requireOrganiserSession()
  const [organiser, events] = await Promise.all([
    findOrganiserProfile(session.organiser_id),
    findOrganiserEvents(session.organiser_id),
  ])
  if (!organiser) notFound()
  const published = events.filter((event) => event.is_published)
  const drafts = events.filter((event) => !event.is_published)
  const ticketsSold = events.reduce(
    (total, event) => total + TICKET_TYPES.reduce((sum, { key }) => sum + event[`${key}_sold`], 0),
    0,
  )
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero
        title={`Welcome back, ${organiser.username}.`}
        description={
          <>
            <strong>{organiser.event_manager_name}</strong> — {organiser.event_manager_desc}
          </>
        }
      >
        <div className="dashboard-stats">
          <StatCard value={published.length} label="Published events" />
          <StatCard value={drafts.length} label="Draft events" />
          <StatCard value={ticketsSold} label="Tickets booked" />
        </div>
      </PageHero>
      <section className="section-toolbar">
        <div className="toolbar-copy">
          <div>
            <h2>Published events</h2>
          </div>
        </div>
        <LinkButton href="/organiser/event/new">Create new event</LinkButton>
      </section>
      <section className="event-grid" aria-label="Published events">
        {published.length ? (
          published.map((event) => <OrganiserEventCard key={event.event_id} event={event} />)
        ) : (
          <div className="empty-state">
            <h3>No published events yet.</h3>
            <p>Create a new event and publish it when you are ready for attendees to book.</p>
            <LinkButton href="/organiser/event/new">Create your first event</LinkButton>
          </div>
        )}
      </section>
      <section className="section-toolbar">
        <div className="toolbar-copy">
          <div>
            <h2>Draft events</h2>
          </div>
        </div>
      </section>
      <section className="event-grid" aria-label="Draft events">
        {drafts.length ? (
          drafts.map((event) => <OrganiserEventCard key={event.event_id} event={event} />)
        ) : (
          <div className="empty-state">
            <h3>No drafts right now.</h3>
            <p>Drafts will appear here when you save an event before publishing.</p>
          </div>
        )}
      </section>
    </main>
  )
}
