'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getDb, execute } from '@/lib/db'
import { getSession } from '@/lib/session'

const schema = z.object({
  managerName: z.string().trim().min(1).max(120),
  managerDesc: z.string().trim().min(1).max(500),
})

export type SettingsState = {
  error?: string
  values?: { managerName: string; managerDesc: string }
}

export async function updateSettingsAction(
  _prevState: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const values = {
    managerName: String(formData.get('managerName') ?? ''),
    managerDesc: String(formData.get('managerDesc') ?? ''),
  }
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
    session.managerName = result.data.managerName
    session.managerDesc = result.data.managerDesc
    await session.save()
  } catch (error) {
    console.error('Settings update failed:', error)
    return { error: 'Unable to update your profile. Please try again.', values }
  }
  redirect('/organiser/home')
}
