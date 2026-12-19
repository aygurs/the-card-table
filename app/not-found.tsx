import { LinkButton } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="auth-card">
      <section className="page-section">
        <h1>Page not found.</h1>
        <p>This page or event is no longer available.</p>
        <div className="form-actions">
          <LinkButton href="/">Back to home</LinkButton>
        </div>
      </section>
    </main>
  )
}
