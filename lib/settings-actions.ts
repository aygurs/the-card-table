'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { revalidateEventPages } from '@/lib/revalidate-events'
import { readFormValues } from '@/lib/form-values'
import type { FormState } from '@/lib/types'
import { z } from 'zod'
import { getDb, execute } from '@/lib/db'
import { getSession } from '@/lib/session'

const schema = z.object({
  managerName: z.string().trim().min(1).max(120),
  managerDesc: z.string().trim().min(1).max(500),
})

export async function updateSettingsAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const values = readFormValues(formData)
  const result = schema.safeParse(values)
  if (!result.success)
    return { values, error: 'Enter a name (up to 120 characters) and description (up to 500 characters).' }

  const session = await getSession()
  if (!session.organiser_id) return { error: 'Please log in again.', values }

  try {
    const db = getDb()
    const update = await execute(
      db,
      'UPDATE organisers SET event_manager_name = ?, event_manager_desc = ? WHERE organiser_id = ?',
      [result.data.managerName, result.data.managerDesc, session.organiser_id],
    )
    if (!update.rowsAffected) return { error: 'Organiser profile not found.', values }
  } catch (error) {
    console.error('Settings update failed:', error)
    return { error: 'Unable to update your profile. Please try again.', values }
  }
  revalidateEventPages()
  revalidatePath('/organiser/site-settings')
  redirect('/organiser/home')
}
