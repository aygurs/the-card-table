'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { getDb, queryOne, execute } from '@/lib/db'
import { getSession } from '@/lib/session'
import { readFormValues } from '@/lib/form-values'
import type { FormState } from '@/lib/types'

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

// ============================================================
// CREATE ACCOUNT
// ============================================================

export async function createAccountAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  // Validate the submitted form data
  const values = readFormValues(formData)
  const result = createAccountSchema.safeParse(values)

  if (!result.success) {
    return {
      fieldErrors: result.error.flatten().fieldErrors,
      values: {
        username: values.username,
        eventName: values.eventName,
        eventDesc: values.eventDesc,
      },
    }
  }

  const { username, password, eventName, eventDesc } = result.data

  // Hash the password before storing it
  const hashedPassword = await bcrypt.hash(password, 10)

  try {
    await execute(
      getDb(),
      'INSERT INTO organisers (username, password, event_manager_name, event_manager_desc) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, eventName, eventDesc],
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : ''

    if (message.includes('UNIQUE constraint failed')) {
      return {
        error: 'That username is already taken. Please choose another.',
        values: { username, eventName, eventDesc },
      }
    }

    console.error('Account creation failed:', err)
    return {
      error: 'Unable to create your account. Please try again.',
      values: { username, eventName, eventDesc },
    }
  }

  return { success: 'Account created successfully! You can now log in.' }
}

// ============================================================
// LOGIN
// ============================================================

export async function loginAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  // Validate the submitted form data
  const result = loginSchema.safeParse(readFormValues(formData))

  if (!result.success) {
    return { fieldErrors: result.error.flatten().fieldErrors }
  }

  const { username, password } = result.data

  const db = getDb()

  // Look up the organiser by username
  const organiser = await queryOne<{
    organiser_id: number
    password: string
  }>(db, 'SELECT organiser_id, password FROM organisers WHERE username = ?', [username])

  if (!organiser) {
    return { error: 'Invalid username or password.', values: { username } }
  }

  // Check if the entered password matches the stored hash
  const passwordMatches = await bcrypt.compare(password, organiser.password)

  if (!passwordMatches) {
    return { error: 'Invalid username or password.', values: { username } }
  }

  // Store the organiser's data in the session cookie
  const session = await getSession()
  session.organiser_id = organiser.organiser_id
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
