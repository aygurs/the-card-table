'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { getDb, queryOne, execute } from '@/lib/db'
import { getSession } from '@/lib/session'

// ============================================================
// VALIDATION SCHEMAS
// ============================================================

const createAccountSchema = z.object({
  username: z
    .string()
    .min(1, 'Username cannot be empty.')
    .max(15, 'Usernames can only be 15 characters long.')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, hyphens, and underscores.'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'Password must be no more than 72 bytes.',
    ),
  eventName: z.string().trim().min(1, 'Event manager name is required.').max(120),
  eventDesc: z.string().trim().min(1, 'Event manager description is required.').max(500),
})

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required.'),
  password: z.string().min(1, 'Password is required.'),
})

// State types for these actions
export type AuthState = {
  errors?: Partial<Record<string, string[]>>
  error?: string
  success?: string
  formData?: { username?: string; eventName?: string; eventDesc?: string }
}

// ============================================================
// CREATE ACCOUNT
// ============================================================

export async function createAccountAction(prevState: AuthState, formData: FormData): Promise<AuthState> {
  // Validate the submitted form data
  const result = createAccountSchema.safeParse(Object.fromEntries(formData))

  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors,
      formData: {
        username: formData.get('username') as string,
        eventName: formData.get('eventName') as string,
        eventDesc: formData.get('eventDesc') as string,
      },
    }
  }

  const { username, password, eventName, eventDesc } = result.data

  // Hash the password before storing it
  const hashedPassword = await bcrypt.hash(password, 10)

  const db = getDb()

  try {
    await execute(
      db,
      'INSERT INTO organisers (username, password, event_manager_name, event_manager_desc) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, eventName, eventDesc],
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : ''

    if (message.includes('UNIQUE constraint failed')) {
      return {
        error: 'That username is already taken. Please choose another.',
        formData: { username, eventName, eventDesc },
      }
    }

    console.error('Account creation failed:', err)
    return {
      error: 'Unable to create your account. Please try again.',
      formData: { username, eventName, eventDesc },
    }
  }

  return { success: 'Account created successfully! You can now log in.' }
}

// ============================================================
// LOGIN
// ============================================================

export async function loginAction(prevState: AuthState, formData: FormData): Promise<AuthState> {
  // Validate the submitted form data
  const result = loginSchema.safeParse(Object.fromEntries(formData))

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors }
  }

  const { username, password } = result.data

  const db = getDb()

  // Look up the organiser by username
  const organiser = await queryOne<{
    organiser_id: number
    username: string
    password: string
    event_manager_name: string
    event_manager_desc: string
  }>(db, 'SELECT * FROM organisers WHERE username = ?', [username])

  if (!organiser) {
    return { error: 'Invalid username or password.', formData: { username } }
  }

  // Check if the entered password matches the stored hash
  const passwordMatches = await bcrypt.compare(password, organiser.password)

  if (!passwordMatches) {
    return { error: 'Invalid username or password.', formData: { username } }
  }

  // Store the organiser's data in the session cookie
  const session = await getSession()
  session.organiser_id = organiser.organiser_id
  session.username = organiser.username
  session.managerName = organiser.event_manager_name
  session.managerDesc = organiser.event_manager_desc
  await session.save()

  redirect('/organiser/home')
}

// ============================================================
// LOGOUT
// ============================================================

export async function logoutAction() {
  const session = await getSession()
  session.destroy()
  redirect('/organiser/login')
}
