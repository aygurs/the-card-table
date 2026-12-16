'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getDb, withTransaction } from '@/lib/db'
import { getSession } from '@/lib/session'
import { eventSchema } from '@/lib/event-validation'
import { TICKET_TYPES, today } from '@/lib/tickets'
import type { Event, EventFormState } from '@/lib/types'

function formValues(formData: FormData) {
  return Object.fromEntries(
    [...formData.entries()].filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && !entry[0].startsWith('$ACTION'),
    ),
  )
}

function validationError(formData: FormData, error: string): EventFormState {
  return { error, values: formValues(formData) }
}

function databaseError(error: unknown) {
  if (error instanceof Error && error.message.includes('UNIQUE constraint failed: events.event_name')) {
    return 'An event with that name already exists.'
  }
  console.error('Event write failed:', error)
  return 'Unable to save the event. Please try again.'
}

export async function createEventAction(
  _prevState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const session = await getSession()
  if (!session.organiser_id) return validationError(formData, 'Please log in again.')

  const parsed = eventSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return validationError(formData, parsed.error.issues[0].message)
  const data = parsed.data
  const published = data.action === 'publish' ? 1 : 0
  const now = today()

  try {
    const db = await getDb()
    const organiser = await db.get<{ event_manager_name: string }>(
      'SELECT event_manager_name FROM organisers WHERE organiser_id = ?',
      [session.organiser_id],
    )
    if (!organiser) return validationError(formData, 'Organiser profile not found. Please log in again.')

    await db.run(
      `INSERT INTO events (
        organiser_id, event_name, event_description, event_location, date_of_event,
        kids_go_free, free_kids_age_limit, is_published, date_published, date_created,
        date_last_modified, adult_qty, adult_price, senior_qty, senior_price,
        child_qty, child_price, student_qty, student_price, disabled_qty, disabled_price,
        event_manager_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.organiser_id,
        data.name,
        data.description,
        data.location,
        data.date,
        data.kidsFree === 'Y' ? 1 : 0,
        data.kidsFree === 'Y' ? Number(data.freeAge) : null,
        published,
        published ? now : null,
        now,
        published ? null : now,
        data.adultQty,
        data.adultPrice,
        data.seniorQty,
        data.seniorPrice,
        data.childQty,
        data.childPrice,
        data.studentQty,
        data.studentPrice,
        data.disabledQty,
        data.disabledPrice,
        organiser.event_manager_name,
      ],
    )
  } catch (error) {
    return validationError(formData, databaseError(error))
  }
  revalidatePath('/attendee/home')
  redirect('/organiser/home')
}

export async function updateEventAction(
  eventId: number,
  _prevState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const session = await getSession()
  if (!session.organiser_id) return validationError(formData, 'Please log in again.')

  const parsed = eventSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return validationError(formData, parsed.error.issues[0].message)
  const data = parsed.data
  const published = data.action === 'publish' ? 1 : 0
  const now = today()

  try {
    const result = await withTransaction(async (db) => {
      const existing = await db.get<Event>('SELECT * FROM events WHERE event_id = ? AND organiser_id = ?', [
        eventId,
        session.organiser_id,
      ])
      if (!existing) return 'Event not found or you do not have permission to edit it.'

      for (const { key, label } of TICKET_TYPES) {
        if (data[`${key}Qty`] < existing[`${key}_sold`]) {
          return `You cannot reduce ${label.toLowerCase()} tickets below the number already sold (${existing[`${key}_sold`]}).`
        }
      }

      await db.run(
        `UPDATE events SET event_name = ?, event_description = ?, event_location = ?, date_of_event = ?,
          kids_go_free = ?, free_kids_age_limit = ?, is_published = ?, date_published = ?, date_last_modified = ?,
          adult_qty = ?, adult_price = ?, senior_qty = ?, senior_price = ?, child_qty = ?, child_price = ?,
          student_qty = ?, student_price = ?, disabled_qty = ?, disabled_price = ?
          WHERE event_id = ? AND organiser_id = ?`,
        [
          data.name,
          data.description,
          data.location,
          data.date,
          data.kidsFree === 'Y' ? 1 : 0,
          data.kidsFree === 'Y' ? Number(data.freeAge) : null,
          published,
          existing.date_published ?? (published ? now : null),
          now,
          data.adultQty,
          data.adultPrice,
          data.seniorQty,
          data.seniorPrice,
          data.childQty,
          data.childPrice,
          data.studentQty,
          data.studentPrice,
          data.disabledQty,
          data.disabledPrice,
          eventId,
          session.organiser_id,
        ],
      )
      return null
    })
    if (result) return validationError(formData, result)
  } catch (error) {
    return validationError(formData, databaseError(error))
  }

  revalidatePath('/attendee/home')
  revalidatePath(`/attendee/event/${eventId}`)
  redirect('/organiser/home')
}

export async function deleteEventAction(
  eventId: number,
  _prevState: EventFormState,
  _formData: FormData,
): Promise<EventFormState> {
  const session = await getSession()
  if (!session.organiser_id) return { error: 'Please log in again.' }
  try {
    const db = await getDb()
    const result = await db.run('DELETE FROM events WHERE event_id = ? AND organiser_id = ?', [
      eventId,
      session.organiser_id,
    ])
    if (!result.changes) return { error: 'Event not found or you do not have permission to delete it.' }
  } catch (error) {
    return { error: databaseError(error) }
  }
  revalidatePath('/attendee/home')
  revalidatePath(`/attendee/event/${eventId}`)
  redirect('/organiser/home')
}
