import type { Metadata } from 'next'
import { TICKET_TYPES, formatPrice } from '@/lib/tickets'
import PageHero from '@/components/ui/PageHero'
import BackLink from '@/components/ui/BackLink'
import StatCard from '@/components/ui/StatCard'
import { notFound } from 'next/navigation'
import { getDb, queryOne } from '@/lib/db'
import { requireOrganiserSession } from '@/lib/session'
import type { Event } from '@/lib/types'

type Props = {
  params: Promise<{ id: string }>
}

// Read-only ticket performance summary for an organiser's event
export const metadata: Metadata = { title: 'Event summary' }

export default async function EventInfoPage({ params }: Props) {
  const { id } = await params
  const session = await requireOrganiserSession()
  const db = getDb()

  const event = await queryOne<Event>(db, 'SELECT * FROM events WHERE event_id = ? AND organiser_id = ?', [
    id,
    session.organiser_id,
  ])

  if (!event) {
    notFound()
  }

  // Build a summary of each ticket type's performance
  const ticketTypes = TICKET_TYPES.map(({ key, label }) => ({
    label,
    sold: event[`${key}_sold`],
    qty: event[`${key}_qty`],
    price: event[`${key}_price`],
  }))

  return (
    <main id="main-content" tabIndex={-1} className="form-shell">
      <BackLink href="/organiser/home" label="Back to organiser home" />
      <PageHero
        title={event.event_name}
        description={
          <>
            <strong>Organiser:</strong> {event.event_manager_name}
          </>
        }
      >
        <div className="dashboard-stats">
          <StatCard
            value={ticketTypes.reduce((total, ticket) => total + ticket.sold, 0)}
            label="Tickets booked"
          />
          <StatCard value={event.event_location} label="Location" />
          <StatCard value={event.kids_go_free ? 'Yes' : 'No'} label="Kids go free" />
        </div>
      </PageHero>

      <section className="page-section">
        <h2>Event details</h2>
        <div className="field-panel">
          <p>
            <strong>Description:</strong> {event.event_description}
          </p>
        </div>
      </section>

      <section className="page-section">
        <h2>Tickets summary</h2>
        <div className="ticket-summary-grid">
          {ticketTypes.map(({ label, sold, qty, price }) => (
            <p key={label}>
              <strong>{label}</strong>
              <br />
              Price: {formatPrice(price)}
              <br />
              Sold: {sold}
              <br />
              Left: {qty - sold}
            </p>
          ))}
        </div>

        <div className="helper-note">
          {event.kids_go_free ? (
            <p>
              Children aged <strong>{event.free_kids_age_limit}</strong> and under go free.
            </p>
          ) : (
            <p>Kids do not go free for this event.</p>
          )}
        </div>
      </section>
    </main>
  )
}
