import type { Metadata } from 'next'
import { canonical } from '@/lib/site'
import { findUpcomingEvents, searchTerm } from '@/lib/public-events'
import EventSearch from '@/components/EventSearch'
import PublicEventList from '@/components/PublicEventList'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Browse events',
  description: 'Browse upcoming trading card tournaments, trade nights and community meetups.',
  alternates: { canonical: canonical('/attendee/home') },
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function AttendeeHomePage({ searchParams }: Props) {
  const params = await searchParams
  const q = searchTerm(params.q)
  const location = searchTerm(params.location)
  const events = await findUpcomingEvents({ q, location })
  const filtered = Boolean(q || location)

  return (
    <main id="main-content" className="directory-page" tabIndex={-1}>
      <header className="directory-intro">
        <h1>Browse events</h1>
        <p>Find tournaments, trade nights and community meetups.</p>
      </header>
      <EventSearch key={JSON.stringify([q, location])} q={q} location={location} />
      <section className="upcoming-events" aria-labelledby="results-heading">
        <div className="directory-heading">
          <h2 id="results-heading">{filtered ? 'Search results' : 'Upcoming events'}</h2>
          <p>{`${events.length} ${events.length === 1 ? 'event' : 'events'}`}</p>
        </div>
        <PublicEventList events={events} filtered={filtered} />
      </section>
    </main>
  )
}
