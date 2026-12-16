import PageHero from '@/components/ui/PageHero'
import { notFound } from 'next/navigation'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/session'
import SettingsForm from './SettingsForm'

// Server Component: fetches current settings and passes them to the form
export default async function SiteSettingsPage() {
  const session = await getSession()
  const db = await getDb()

  const organiser = await db.get<{ event_manager_name: string; event_manager_desc: string }>(
    'SELECT event_manager_name, event_manager_desc FROM organisers WHERE organiser_id = ?',
    [session.organiser_id],
  )

  if (!organiser) {
    notFound()
  }

  return (
    <main id="main-content" className="form-shell">
      <PageHero
        title="Update your public profile."
        description="These details appear to attendees on newly created events. Existing events will not be changed."
      />

      <SettingsForm managerName={organiser.event_manager_name} managerDesc={organiser.event_manager_desc} />
    </main>
  )
}
