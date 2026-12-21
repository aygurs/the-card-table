'use server'

import { redirect } from 'next/navigation'
import { revalidateEventPages } from '@/lib/revalidate-events'
import { readFormValues } from '@/lib/form-values'
import { findOwnedEvent } from '@/lib/events'
import { findOrganiserProfile } from '@/lib/organisers'
import { getDb, withTransaction, execute } from '@/lib/db'
import { getSession } from '@/lib/session'
import { eventSchema } from '@/lib/event-validation'
import { TICKET_TYPES, today } from '@/lib/tickets'
import type { FormState } from '@/lib/types'

function validationError(formData: FormData, error: string): FormState {
  return { error, values: readFormValues(formData) }
}

function databaseError(error: unknown) {
  if (error instanceof Error && error.message.includes('UNIQUE constraint failed: events.event_name')) {
    return 'An event with that name already exists.'
  }
  console.error('Event write failed:', error)
  return 'Unable to save the event. Please try again.'
}

export async function createEventAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession()
  const organiserId = session.organiser_id
  if (!organiserId) return validationError(formData, 'Please log in again.')

  const parsed = eventSchema.safeParse(readFormValues(formData))
  if (!parsed.success) return validationError(formData, parsed.error.issues[0].message)
  const data = parsed.data
  const published = data.action === 'publish' ? 1 : 0
  const now = today()

  try {
    const db = getDb()
    const organiser = await findOrganiserProfile(organiserId)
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
  revalidateEventPages()
  redirect('/organiser/home')
}

export async function updateEventAction(
  eventId: number,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession()
  const organiserId = session.organiser_id
  if (!organiserId) return validationError(formData, 'Please log in again.')

  const parsed = eventSchema.safeParse(readFormValues(formData))
  if (!parsed.success) return validationError(formData, parsed.error.issues[0].message)
  const data = parsed.data
  const published = data.action === 'publish' ? 1 : 0
  const now = today()

  try {
    const result = await withTransaction(async (db) => {
      const existing = await findOwnedEvent(eventId, organiserId, db)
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

  revalidateEventPages(eventId)
  redirect('/organiser/home')
}

// Publish the stored draft without trusting event details from the browser.
export async function publishDraftAction(
  eventId: number,
  _prevState: FormState,
  _formData: FormData,
): Promise<FormState> {
  const session = await getSession()
  const organiserId = session.organiser_id
  if (!organiserId) return { error: 'Please log in again.' }

  try {
    const error = await withTransaction(async (db) => {
      const event = await findOwnedEvent(eventId, organiserId, db)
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

  revalidateEventPages(eventId)
  return {}
}

export async function deleteEventAction(
  eventId: number,
  _prevState: FormState,
  _formData: FormData,
): Promise<FormState> {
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
  revalidateEventPages(eventId)
  redirect('/organiser/home')
}
