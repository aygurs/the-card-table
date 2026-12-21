'use client'

import { useActionState } from 'react'
import type { FormState } from '@/lib/types'
import { loginAction } from '@/lib/auth-actions'
import FormField from '@/components/ui/FormField'
import SubmitButton from '@/components/ui/SubmitButton'
import FeedbackMessage from '@/components/ui/FeedbackMessage'
import { LinkButton } from '@/components/ui/Button'

export default function LoginPage() {
  const [state, formAction] = useActionState(loginAction, {} as FormState)
  return (
    <main id="main-content" tabIndex={-1} className="auth-card">
      <section className="page-section">
        <h1>Log in to your dashboard.</h1>
        <p>Manage published events, edit drafts and update your organiser profile.</p>
        <form action={formAction}>
          <FormField
            label="Username"
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            defaultValue={state.values?.username}
            error={state.fieldErrors?.username?.[0]}
            required
          />
          <FormField
            label="Password"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            error={state.fieldErrors?.password?.[0]}
            required
          />
          <div className="form-actions">
            <SubmitButton>Login</SubmitButton>
            <LinkButton href="/organiser/create-account" variant="secondary">
              Create account
            </LinkButton>
          </div>
          <FeedbackMessage message={state.error} />
        </form>
      </section>
    </main>
  )
}
