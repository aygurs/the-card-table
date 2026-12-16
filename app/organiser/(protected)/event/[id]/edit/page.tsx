import PageHero from '@/components/ui/PageHero'
import { notFound } from 'next/navigation'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/session'
import EventForm from '@/components/EventForm'
import DeleteEventForm from '@/components/DeleteEventForm'
import type { Event } from '@/lib/types'

type Props = {
  params: Promise<{ id: string }>
}

// Fetches the event and pre-fills the form for editing
export default async function EditEventPage({ params }: Props) {
  const { id } = await params
  const session = await getSession()
  const db = await getDb()

  // Only allow the event owner to edit it
  const event = await db.get<Event>('SELECT * FROM events WHERE event_id = ? AND organiser_id = ?', [
    id,
    session.organiser_id,
  ])

  if (!event) {
    notFound()
  }

  return (
    <main id="main-content" className="form-shell">
      <PageHero
        title="Update your event."
        description="Change the event details, adjust ticket quantities or update the status."
      />

      {/* EventForm receives the existing event and handles the update action internally */}
      <EventForm event={event} />

      {/* Delete is offered here on the edit page as well */}
      <section className="page-section">
        <h2>Danger zone</h2>
        <p>Deleting an event is permanent and cannot be undone.</p>
        <div className="form-actions">
          <DeleteEventForm eventId={event.event_id} />
        </div>
      </section>
    </main>
  )
}
