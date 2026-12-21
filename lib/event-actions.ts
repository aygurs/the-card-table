'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getDb, withTransaction, queryOne, execute } from '@/lib/db'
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
  const organiserId = session.organiser_id
  if (!organiserId) return validationError(formData, 'Please log in again.')

  const parsed = eventSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return validationError(formData, parsed.error.issues[0].message)
  const data = parsed.data
  const published = data.action === 'publish' ? 1 : 0
  const now = today()

  try {
    const db = getDb()
    const organiser = await queryOne<{ event_manager_name: string }>(
      db,
      'SELECT event_manager_name FROM organisers WHERE organiser_id = ?',
      [organiserId],
    )
    if (!organiser) return validationError(formData, 'Organiser profile not found. Please log in again.')

    await execute(
      db,
      `INSERT INTO events (
        organiser_id, event_name, event_description, event_location, date_of_event,
        kids_go_free, free_kids_age_limit, is_published, date_published, date_created,
        date_last_modified, adult_qty, adult_price, senior_qty, senior_price,
        child_qty, child_price, student_qty, student_price, disabled_qty, disabled_price,
        event_manager_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        organiserId,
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
  revalidatePath('/')
  revalidatePath('/attendee/home')
  redirect('/organiser/home')
}

export async function updateEventAction(
  eventId: number,
  _prevState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const session = await getSession()
  const organiserId = session.organiser_id
  if (!organiserId) return validationError(formData, 'Please log in again.')

  const parsed = eventSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return validationError(formData, parsed.error.issues[0].message)
  const data = parsed.data
  const published = data.action === 'publish' ? 1 : 0
  const now = today()

  try {
    const result = await withTransaction(async (db) => {
      const existing = await queryOne<Event>(
        db,
        'SELECT * FROM events WHERE event_id = ? AND organiser_id = ?',
        [eventId, organiserId],
      )
      if (!existing) return 'Event not found or you do not have permission to edit it.'

      for (const { key, label } of TICKET_TYPES) {
        if (data[`${key}Qty`] < existing[`${key}_sold`]) {
          return `You cannot reduce ${label.toLowerCase()} tickets below the number already sold (${existing[`${key}_sold`]}).`
        }
      }

      await execute(
        db,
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
          organiserId,
        ],
      )
      return null
    })
    if (result) return validationError(formData, result)
  } catch (error) {
    return validationError(formData, databaseError(error))
  }

  revalidatePath('/')
  revalidatePath('/attendee/home')
  revalidatePath(`/attendee/event/${eventId}`)
  redirect('/organiser/home')
}

// Publish the stored draft without trusting event details from the browser.
export async function publishDraftAction(
  eventId: number,
  _prevState: EventFormState,
  _formData: FormData,
): Promise<EventFormState> {
  const session = await getSession()
  const organiserId = session.organiser_id
  if (!organiserId) return { error: 'Please log in again.' }

  try {
    const error = await withTransaction(async (db) => {
      const event = await queryOne<Event>(
        db,
        'SELECT * FROM events WHERE event_id = ? AND organiser_id = ?',
        [eventId, organiserId],
      )
      if (!event) return 'Event not found or you do not have permission to publish it.'
      if (event.is_published) return null

      const ticketValues = Object.fromEntries(
        TICKET_TYPES.flatMap(({ key }) => [
          [`${key}Qty`, String(event[`${key}_qty`])],
          [`${key}Price`, String(event[`${key}_price`])],
        ]),
      )
      const parsed = eventSchema.safeParse({
        ...ticketValues,
        name: event.event_name,
        description: event.event_description,
        location: event.event_location,
        date: event.date_of_event,
        kidsFree: event.kids_go_free ? 'Y' : 'N',
        freeAge: String(event.free_kids_age_limit ?? ''),
        action: 'publish',
      })
      if (!parsed.success) return `${parsed.error.issues[0].message} Edit the draft before publishing.`

      const now = today()
      await execute(
        db,
        `UPDATE events SET is_published = 1, date_published = COALESCE(date_published, ?),
          date_last_modified = ? WHERE event_id = ? AND organiser_id = ? AND is_published = 0`,
        [now, now, eventId, organiserId],
      )
      return null
    })
    if (error) return { error }
  } catch (error) {
    return { error: databaseError(error) }
  }

  revalidatePath('/')
  revalidatePath('/attendee/home')
  revalidatePath('/organiser/home')
  revalidatePath(`/attendee/event/${eventId}`)
  return {}
}

export async function deleteEventAction(
  eventId: number,
  _prevState: EventFormState,
  _formData: FormData,
): Promise<EventFormState> {
  const session = await getSession()
  const organiserId = session.organiser_id
  if (!organiserId) return { error: 'Please log in again.' }
  try {
    const db = getDb()
    const result = await execute(db, 'DELETE FROM events WHERE event_id = ? AND organiser_id = ?', [
      eventId,
      organiserId,
    ])
    if (!result.rowsAffected) return { error: 'Event not found or you do not have permission to delete it.' }
  } catch (error) {
    return { error: databaseError(error) }
  }
  revalidatePath('/')
  revalidatePath('/attendee/home')
  revalidatePath(`/attendee/event/${eventId}`)
  redirect('/organiser/home')
}
