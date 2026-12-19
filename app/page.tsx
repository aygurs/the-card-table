import type { Metadata } from 'next'
import { canonical } from '@/lib/site'
import Header from '@/components/Header'
import { LinkButton } from '@/components/ui/Button'

export const metadata: Metadata = {
  alternates: { canonical: canonical('/') },
}

export default function LandingPage() {
  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Run better card game events.</h1>
            <p>
              Publish tournaments, manage ticket availability and help players discover local trading card
              events.
            </p>
            {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
              <p>Portfolio demo — events and bookings are for demonstration only.</p>
            )}
            <div className="hero-actions">
              <LinkButton href="/organiser/home">Start organising</LinkButton>
              <LinkButton href="/attendee/home" variant="secondary">
                Find an event
              </LinkButton>
            </div>
          </div>

          <aside className="hero-panel" aria-label="Dashboard preview">
            <div className="hero-panel-content">
              <div className="preview-bar">
                <span>Example event</span>
              </div>
              <div className="preview-card">
                <span className="event-status live">Published</span>
                <h2>Friday Night League</h2>
                <p>Pokémon, Magic, Yu-Gi-Oh! and community trade nights in one organised event space.</p>
                <div className="preview-meta">
                  <span>
                    <strong>42</strong>Tickets left
                  </span>
                  <span>
                    <strong>5</strong>Ticket types
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </section>

        <div className="section-title">
          <div>
            <h2 id="choose-role">Organisers and attendees</h2>
          </div>
        </div>

        <section className="role-grid" aria-labelledby="choose-role">
          <article className="index-card">
            <header className="index-card-header">
              <h3>Organiser hub</h3>
            </header>
            <p>Create and publish events, manage tickets and review bookings.</p>
            <LinkButton href="/organiser/home">Go to organiser hub</LinkButton>
          </article>

          <article className="index-card">
            <header className="index-card-header">
              <h3>Attendee hub</h3>
            </header>
            <p>Find upcoming events and book tickets without an account.</p>
            <LinkButton href="/attendee/home">Browse events</LinkButton>
          </article>
        </section>

        <section className="feature-grid" aria-label="Platform features">
          <article className="feature-card">
            <h2>Event pages</h2>
            <p>Each published event gets a dedicated page with date, location, tickets and organiser info.</p>
          </article>
          <article className="feature-card">
            <h2>Save drafts</h2>
            <p>Organisers can prepare events as drafts before publishing them to attendees.</p>
          </article>
          <article className="feature-card">
            <h2>Flexible ticket types</h2>
            <p>Set prices and availability for adults, seniors, children, students and disabled attendees.</p>
          </article>
        </section>
      </main>
    </>
  )
}
