import 'server-only'
import { revalidatePath } from 'next/cache'

// Refresh every view that displays event details, availability or dashboard counts.
export function revalidateEventPages(eventId?: number) {
  revalidatePath('/')
  revalidatePath('/attendee/home')
  revalidatePath('/organiser/home')

  if (eventId !== undefined) {
    revalidatePath(`/attendee/event/${eventId}`)
    revalidatePath(`/organiser/event/${eventId}/info`)
    revalidatePath(`/organiser/event/${eventId}/edit`)
  } else {
    // Profile updates affect all of an organiser's existing events.
    revalidatePath('/attendee/event/[id]', 'page')
    revalidatePath('/organiser/event/[id]/info', 'page')
    revalidatePath('/organiser/event/[id]/edit', 'page')
  }
}
