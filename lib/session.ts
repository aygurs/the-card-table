import 'server-only'
import { getIronSession } from 'iron-session'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

// The shape of data we store in the encrypted session cookie
export type SessionData = {
  organiser_id?: number
  username?: string
  managerName?: string
  managerDesc?: string
}

const SESSION_OPTIONS = {
  // Read from environment variable — never hardcode secrets
  password: process.env.SESSION_SECRET ?? '',
  cookieName: 'tct-session',
  cookieOptions: {
    // Only send cookie over HTTPS when running in production
    secure: process.env.NODE_ENV === 'production',
  },
}

// Call this in any Server Component, Server Action, or Route Handler
// to read or write the current user's session.
export async function getSession() {
  if (SESSION_OPTIONS.password.length < 32) {
    throw new Error(
      'Set SESSION_SECRET to a random value of at least 32 characters in .env.local or the deployment environment.',
    )
  }
  const session = await getIronSession<SessionData>(await cookies(), SESSION_OPTIONS)
  return session
}

// Public pages can render before a session secret has been configured. Only
// decrypt a session cookie when one exists; protected pages still require it.
export async function hasOrganiserSession() {
  const cookieStore = await cookies()
  if (!cookieStore.has(SESSION_OPTIONS.cookieName)) return false
  if (SESSION_OPTIONS.password.length < 32) return false
  const session = await getSession()
  return Boolean(session.organiser_id)
}

// Check access in each protected data fetch, not just the parent layout.
export async function requireOrganiserSession() {
  const session = await getSession()
  if (!session.organiser_id) redirect('/organiser/login')
  return { ...session, organiser_id: session.organiser_id }
}
