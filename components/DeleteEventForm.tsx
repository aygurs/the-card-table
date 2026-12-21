'use client'

import { useActionState } from 'react'
import { deleteEventAction } from '@/lib/event-actions'
import SubmitButton from './ui/SubmitButton'
import FeedbackMessage from './ui/FeedbackMessage'
import type { EventFormState } from '@/lib/types'

export default function DeleteEventForm({ eventId }: { eventId: number }) {
  const [state, formAction] = useActionState(deleteEventAction.bind(null, eventId), {} as EventFormState)
  return (
    <form
      action={formAction}
      className="event-action-form"
      onSubmit={(e) => {
        if (!confirm('Delete this event and its bookings? This cannot be undone.')) e.preventDefault()
      }}
    >
      <SubmitButton variant="danger">Delete event</SubmitButton>
      <FeedbackMessage message={state.error} />
    </form>
  )
}
