import type { Metadata } from 'next'
import PageHero from '@/components/ui/PageHero'
import { notFound } from 'next/navigation'
import { findOrganiserProfile } from '@/lib/organisers'
import { requireOrganiserSession } from '@/lib/session'
import SettingsForm from './SettingsForm'

// Server Component: fetches current settings and passes them to the form
export const metadata: Metadata = { title: 'Organiser settings' }

export default async function SiteSettingsPage() {
  const session = await requireOrganiserSession()
  const organiser = await findOrganiserProfile(session.organiser_id)

  if (!organiser) {
    notFound()
  }

  return (
    <main id="main-content" tabIndex={-1} className="form-shell">
      <PageHero
        title="Update your public profile."
        description="These details appear on all your existing and future events."
      />

      <SettingsForm managerName={organiser.event_manager_name} managerDesc={organiser.event_manager_desc} />
    </main>
  )
}
