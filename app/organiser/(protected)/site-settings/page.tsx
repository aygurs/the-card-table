import type { Metadata } from 'next'
import PageHero from '@/components/ui/PageHero'
import { notFound } from 'next/navigation'
import { getDb, queryOne } from '@/lib/db'
import { requireOrganiserSession } from '@/lib/session'
import SettingsForm from './SettingsForm'

// Server Component: fetches current settings and passes them to the form
export const metadata: Metadata = { title: 'Organiser settings' }

export default async function SiteSettingsPage() {
  const session = await requireOrganiserSession()
  const db = getDb()

  const organiser = await queryOne<{ event_manager_name: string; event_manager_desc: string }>(
    db,
    'SELECT event_manager_name, event_manager_desc FROM organisers WHERE organiser_id = ?',
    [session.organiser_id],
  )

  if (!organiser) {
    notFound()
  }

  return (
    <main id="main-content" tabIndex={-1} className="form-shell">
      <PageHero
        title="Update your public profile."
        description="These details appear to attendees on newly created events. Existing events will not be changed."
      />

      <SettingsForm managerName={organiser.event_manager_name} managerDesc={organiser.event_manager_desc} />
    </main>
  )
}
