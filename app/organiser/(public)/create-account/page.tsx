'use client'

import { useActionState } from 'react'
import { createAccountAction, type AuthState } from '@/lib/auth-actions'
import PageHero from '@/components/ui/PageHero'
import FormField from '@/components/ui/FormField'
import SubmitButton from '@/components/ui/SubmitButton'
import FeedbackMessage from '@/components/ui/FeedbackMessage'
import { LinkButton } from '@/components/ui/Button'

export default function CreateAccountPage() {
  const [state, formAction] = useActionState(createAccountAction, {} as AuthState)
  return (
    <main id="main-content" tabIndex={-1} className="form-shell">
      <PageHero
        title="Set up your organiser profile."
        description="Your event manager name and description will be shown to attendees on your event pages."
      />
      <section className="page-section">
        {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
          <p>This is a portfolio demo. Use fictional details and a password you do not use elsewhere.</p>
        )}
        <form action={formAction}>
          <div className="field-grid">
            <FormField
              label="Username"
              id="username"
              type="text"
              name="username"
              autoComplete="username"
              maxLength={15}
              defaultValue={state.formData?.username}
              error={state.errors?.username?.[0]}
              required
            />
            <FormField
              label="Password"
              id="password"
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={6}
              aria-describedby="password-help"
              error={state.errors?.password?.[0]}
              required
            />
          </div>
          <p className="helper-note" id="password-help">
            Password must contain at least six characters, one uppercase letter and one number.
          </p>
          <FormField
            label="Event manager name"
            id="eventName"
            name="eventName"
            type="text"
            maxLength={120}
            defaultValue={state.formData?.eventName}
            error={state.errors?.eventName?.[0]}
            required
          />
          <FormField
            label="Event manager description"
            id="eventDesc"
            name="eventDesc"
            multiline
            maxLength={500}
            defaultValue={state.formData?.eventDesc}
            error={state.errors?.eventDesc?.[0]}
            required
          />
          <div className="form-actions">
            <SubmitButton>Create account</SubmitButton>
            <LinkButton href="/organiser/login" variant="secondary">
              I already have an account
            </LinkButton>
          </div>
          <FeedbackMessage message={state.success} type="success" />
          <FeedbackMessage message={state.error} />
        </form>
      </section>
    </main>
  )
}
