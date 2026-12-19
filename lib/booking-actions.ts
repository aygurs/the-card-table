'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { withTransaction, queryOne, execute } from '@/lib/db'
import { TICKET_TYPES, ticketsLeft, today } from '@/lib/tickets'
import type { Event, BookingState } from '@/lib/types'

const quantity = z.coerce.number().int().min(0).max(100000)
const bookingSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(50),
  email: z.string().trim().email('Please enter a valid email address.').max(254).toLowerCase(),
  adultQty: quantity,
  childQty: quantity,
  seniorQty: quantity,
  studentQty: quantity,
  disabledQty: quantity,
})

export async function bookEventAction(
  eventId: number,
  _prevState: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const values = Object.fromEntries(
    [...formData.entries()].filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && !entry[0].startsWith('$ACTION'),
    ),
  )
  const parsed = bookingSchema.safeParse(values)
  if (!parsed.success) return { values, fieldErrors: parsed.error.flatten().fieldErrors }
  const data = parsed.data
  if (TICKET_TYPES.every(({ key }) => data[`${key}Qty`] === 0)) {
    return { values, error: 'You must book at least one ticket.' }
  }

  try {
    const result = await withTransaction<BookingState>(async (db) => {
      const event = await queryOne<Event>(
        db,
        'SELECT * FROM events WHERE event_id = ? AND is_published = 1',
        [eventId],
      )
      if (!event || event.date_of_event < today())
        return { values, error: 'This event is no longer open for booking.' }

      for (const { key, label } of TICKET_TYPES) {
        if (data[`${key}Qty`] > ticketsLeft(event, key)) {
          return {
            values,
            error: `Not enough ${label.toLowerCase()} tickets left. Please choose a smaller quantity.`,
          }
        }
      }

      // Match previously stored emails case-insensitively, including older databases.
      let attendee = await queryOne<{ attendee_id: number }>(
        db,
        'SELECT attendee_id FROM attendees WHERE email = ? COLLATE NOCASE',
        [data.email],
      )
      if (!attendee) {
        const inserted = await execute(db, 'INSERT INTO attendees (name, email) VALUES (?, ?)', [
          data.name,
          data.email,
        ])
        if (inserted.lastInsertRowid === undefined) throw new Error('Attendee ID was not returned.')
        attendee = { attendee_id: Number(inserted.lastInsertRowid) }
      }
      const existing = await queryOne(
        db,
        'SELECT booking_id FROM bookings WHERE attendee_id = ? AND event_id = ?',
        [attendee.attendee_id, eventId],
      )
      if (existing)
        return { values, error: 'A booking has already been made for this event using this email address.' }

      await execute(
        db,
        `UPDATE events SET adult_sold = adult_sold + ?, child_sold = child_sold + ?,
          senior_sold = senior_sold + ?, student_sold = student_sold + ?, disabled_sold = disabled_sold + ?
          WHERE event_id = ?`,
        [data.adultQty, data.childQty, data.seniorQty, data.studentQty, data.disabledQty, eventId],
      )
      await execute(
        db,
        `INSERT INTO bookings (attendee_id, event_id, adult_qty, child_qty, senior_qty, student_qty, disabled_qty)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          attendee.attendee_id,
          eventId,
          data.adultQty,
          data.childQty,
          data.seniorQty,
          data.studentQty,
          data.disabledQty,
        ],
      )
      return { success: 'Your booking was successful!' }
    })
    if (result.success) {
      revalidatePath('/attendee/home')
      revalidatePath(`/attendee/event/${eventId}`)
      revalidatePath('/organiser/home')
      revalidatePath(`/organiser/event/${eventId}/info`)
    }
    return result
  } catch (error) {
    console.error('Booking failed:', error)
    return { values, error: 'Unable to complete your booking. Please try again.' }
  }
}
