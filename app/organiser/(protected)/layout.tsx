import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import Header from '@/components/Header'

// Protects all /organiser/(protected)/* routes.
// If the user is not logged in, they are sent to the login page.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Organiser', robots: { index: false, follow: false } }

export default async function ProtectedOrgLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()

  if (!session.organiser_id) {
    redirect('/organiser/login')
  }

  return (
    <>
      <Header />
      {children}
    </>
  )
}
