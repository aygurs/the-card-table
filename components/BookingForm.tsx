'use client'

import { useActionState, useEffect, useState } from 'react'
import { bookEventAction } from '@/lib/booking-actions'
import { TICKET_TYPES, ticketsLeft, formatPrice, eventStatus } from '@/lib/tickets'
import type { Event, BookingState } from '@/lib/types'
import FormField from './ui/FormField'
import SubmitButton from './ui/SubmitButton'
import FeedbackMessage from './ui/FeedbackMessage'

export default function BookingForm({ event }: { event: Event }) {
  const [state, formAction] = useActionState(bookEventAction.bind(null, event.event_id), {} as BookingState)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const status = eventStatus(event)
  const total = TICKET_TYPES.reduce(
    (sum, { key }) =>
      sum + Math.min(Math.max(ticketsLeft(event, key), 0), quantities[key] ?? 0) * event[`${key}_price`],
    0,
  )
  useEffect(() => {
    if (state.success) setQuantities({})
  }, [state])

  return (
    <section className="page-section">
      <h2>Book your tickets</h2>
      {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
        <p>This is a portfolio demo. No payment is taken. Use fictional details when booking.</p>
      )}
      <FeedbackMessage message={state.success} type="success" />
      {status.label !== 'Open' ? (
        <p>This event is {status.label.toLowerCase()}. Bookings are closed.</p>
      ) : (
        <form action={formAction}>
          {TICKET_TYPES.map(({ key, label }) => {
            const left = Math.max(0, ticketsLeft(event, key))
            const field = `${key}Qty`
            return (
              <div className="ticket-row" key={key}>
                <div className="field-group">
                  <label htmlFor={field}>{label} tickets</label>
                  <small>
                    {formatPrice(event[`${key}_price`])} each · {left} left
                  </small>
                </div>
                <div>
                  <input
                    id={field}
                    name={field}
                    type="number"
                    min={0}
                    max={left}
                    step={1}
                    value={Math.min(left, quantities[key] ?? 0)}
                    onChange={(e) =>
                      setQuantities((current) => ({
                        ...current,
                        [key]: Math.max(0, Math.min(left, Number(e.target.value) || 0)),
                      }))
                    }
                    disabled={left === 0}
                    aria-invalid={Boolean(state.fieldErrors?.[field])}
                    aria-describedby={state.fieldErrors?.[field] ? `${field}-error` : undefined}
                  />
                  {left === 0 && <input type="hidden" name={field} value="0" />}
                  {state.fieldErrors?.[field] && (
                    <p className="error-text" role="alert" id={`${field}-error`}>
                      {state.fieldErrors[field][0]}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
          <div className="helper-note">
            <p>
              {event.kids_go_free && event.free_kids_age_limit !== null
                ? `Children aged ${event.free_kids_age_limit} and under go free.`
                : 'Kids do not go free for this event. Please book a child ticket.'}
            </p>
          </div>
          <div className="field-grid">
            <FormField
              label="Your name"
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={50}
              defaultValue={state.values?.name ?? ''}
              error={state.fieldErrors?.name?.[0]}
              required
            />
            <FormField
              label="Your email"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              defaultValue={state.values?.email ?? ''}
              error={state.fieldErrors?.email?.[0]}
              required
            />
          </div>
          <div className="form-actions">
            <SubmitButton>Confirm booking</SubmitButton>
            <p>
              <strong>Total: {formatPrice(total)}</strong>
            </p>
          </div>
          <FeedbackMessage message={state.error} />
        </form>
      )}
    </section>
  )
}
