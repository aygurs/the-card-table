'use client'

import { useActionState } from 'react'
import { publishDraftAction } from '@/lib/event-actions'
import SubmitButton from './ui/SubmitButton'
import FeedbackMessage from './ui/FeedbackMessage'

export default function PublishEventForm({ eventId }: { eventId: number }) {
  const [state, formAction] = useActionState(publishDraftAction.bind(null, eventId), {})

  return (
    <form action={formAction} className="event-action-form">
      <SubmitButton variant="success">Publish</SubmitButton>
      <FeedbackMessage message={state.error} />
    </form>
  )
}
