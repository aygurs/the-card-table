'use client'

import { Button, LinkButton } from '@/components/ui/Button'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main-content" tabIndex={-1} className="auth-card">
      <section className="page-section">
        <h1>Something went wrong.</h1>
        <p>Unable to load this page. Please try again.</p>
        <div className="form-actions">
          <Button onClick={reset}>Try again</Button>
          <LinkButton href="/" variant="secondary">
            Back to home
          </LinkButton>
        </div>
      </section>
    </main>
  )
}
