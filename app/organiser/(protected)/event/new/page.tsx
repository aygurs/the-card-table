import type { Metadata } from 'next'
import PageHero from '@/components/ui/PageHero'
import EventForm from '@/components/EventForm'

// Page for creating a brand new event — passes no event to EventForm
export const metadata: Metadata = { title: 'Create event' }

export default function NewEventPage() {
  return (
    <main id="main-content" tabIndex={-1} className="form-shell">
      <PageHero
        title="Create a new event."
        description="Add the core event information, ticket categories and publishing status."
      />

      <EventForm />
    </main>
  )
}
