'use client'

import { useActionState, useState } from 'react'
import { createEventAction, updateEventAction } from '@/lib/event-actions'
import { TICKET_TYPES } from '@/lib/tickets'
import type { Event, EventFormState } from '@/lib/types'
import FormField from './ui/FormField'
import SubmitButton from './ui/SubmitButton'
import FeedbackMessage from './ui/FeedbackMessage'

export default function EventForm({ event }: { event?: Event }) {
  const action = event ? updateEventAction.bind(null, event.event_id) : createEventAction
  const [state, formAction] = useActionState(action, {} as EventFormState)
  const [kidsFree, setKidsFree] = useState(event?.kids_go_free === 1 ? 'Y' : 'N')
  const value = (
    field: keyof NonNullable<EventFormState['values']>,
    original: string | number | null | undefined = '',
  ) => state.values?.[field] ?? String(original ?? '')

  return (
    <section className="page-section">
      <form action={formAction}>
        <div className="field-panel">
          <FormField
            label="Event Name"
            id="name"
            name="name"
            type="text"
            defaultValue={value('name', event?.event_name)}
            maxLength={120}
            required
          />
          <FormField
            label="Event Description"
            id="description"
            name="description"
            multiline
            defaultValue={value('description', event?.event_description)}
            maxLength={2500}
            required
          />
          <div className="field-grid">
            <FormField
              label="Date of Event"
              id="date"
              name="date"
              type="date"
              defaultValue={value('date', event?.date_of_event)}
              required
            />
            <FormField
              label="Location of Event"
              id="location"
              name="location"
              type="text"
              defaultValue={value('location', event?.event_location)}
              maxLength={200}
              required
            />
          </div>
        </div>

        <div className="section-title">
          <div>
            <h2>Set ticket availability</h2>
          </div>
        </div>

        <div className="ticket-field-grid">
          {TICKET_TYPES.map(({ key, label }) => (
            <fieldset key={key}>
              <legend>{label} Tickets</legend>
              <FormField
                label="Quantity"
                id={`${key}Qty`}
                name={`${key}Qty`}
                type="number"
                min={event?.[`${key}_sold`] ?? 0}
                max={100000}
                step={1}
                defaultValue={value(`${key}Qty`, event?.[`${key}_qty`] ?? 0)}
                required
              />
              <FormField
                label="Price (£)"
                id={`${key}Price`}
                name={`${key}Price`}
                type="number"
                min={0}
                max={100000}
                step="0.01"
                defaultValue={value(`${key}Price`, event?.[`${key}_price`] ?? 0)}
                required
              />
            </fieldset>
          ))}
          <fieldset>
            <legend>Kids go free</legend>
            <div className="radio-row">
              <label>
                <input
                  type="radio"
                  name="kidsFree"
                  value="Y"
                  checked={kidsFree === 'Y'}
                  onChange={() => setKidsFree('Y')}
                />
                Yes
              </label>
              <label>
                <input
                  type="radio"
                  name="kidsFree"
                  value="N"
                  checked={kidsFree === 'N'}
                  onChange={() => setKidsFree('N')}
                />
                No
              </label>
            </div>
            {kidsFree === 'Y' && (
              <FormField
                label="Maximum age (inclusive)"
                id="freeAge"
                name="freeAge"
                type="number"
                min={0}
                max={17}
                step={1}
                defaultValue={value('freeAge', event?.free_kids_age_limit)}
                required
              />
            )}
          </fieldset>
        </div>

        {event && (
          <p className="meta-card">
            <strong>Last modified:</strong> {event.date_last_modified ?? 'Not yet'}
          </p>
        )}
        <FeedbackMessage message={state.error} />
        <div className="form-actions">
          <SubmitButton name="action" value="publish" variant="success">
            Publish
          </SubmitButton>
          <SubmitButton name="action" value="draft" variant="secondary">
            Save as Draft
          </SubmitButton>
        </div>
      </form>
    </section>
  )
}
