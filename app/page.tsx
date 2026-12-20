import type { Metadata } from 'next'
import Image from 'next/image'
import heroImage from '@/public/media/hero.webp'
import Link from 'next/link'
import { canonical } from '@/lib/site'
import { findUpcomingEvents } from '@/lib/public-events'
import Header from '@/components/Header'
import EventSearch from '@/components/EventSearch'
import PublicEventList from '@/components/PublicEventList'
import { LinkButton } from '@/components/ui/Button'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { alternates: { canonical: canonical('/') } }

export default async function LandingPage() {
  const events = await findUpcomingEvents({}, 3)

  return (
    <>
      <Header />
      <main id="main-content" className="landing-page" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <Image className="hero-image" src={heroImage} alt="" fill priority sizes="100vw" />
          <div className="hero-inner">
            <div className="hero-copy">
              <h1 id="hero-title">Your next match is waiting.</h1>
              <p>
                Find trading card game events near you, from competitive tournaments to casual games and trade
                nights at local venues.
              </p>
              <div className="hero-actions">
                <LinkButton href="/attendee/home">Find events</LinkButton>
                <LinkButton href="/organiser/home" variant="secondary">
                  Organise an event
                </LinkButton>
              </div>
            </div>
          </div>
        </section>
        <div className="search-band">
          <div className="content-width">
            <EventSearch />
          </div>
        </div>
        <div className="content-width landing-content">
          {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
            <p className="demo-notice">Portfolio demo — events and bookings are for demonstration only.</p>
          )}
          <section className="upcoming-events" aria-labelledby="upcoming-title">
            <div className="directory-heading">
              <h2 id="upcoming-title">Upcoming tournaments</h2>
              <Link href="/attendee/home" className="text-link">
                View all events <span aria-hidden="true">→</span>
              </Link>
            </div>
            <PublicEventList events={events} />
          </section>
          <section className="host-section" aria-labelledby="host-title">
            <div>
              <h2 id="host-title">Bring players together.</h2>
              <p>Hosting a tournament or trade night? Publish your event and manage bookings in one place.</p>
            </div>
            <LinkButton href="/organiser/home" variant="secondary">
              Organise an event
            </LinkButton>
          </section>
        </div>
      </main>
    </>
  )
}
