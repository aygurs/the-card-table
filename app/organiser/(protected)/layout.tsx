import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import Header from '@/components/Header'

// Protects all /organiser/(protected)/* routes.
// If the user is not logged in, they are sent to the login page.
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
