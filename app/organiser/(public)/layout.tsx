import Header from '@/components/Header'
import { hasOrganiserSession } from '@/lib/session'
import { redirect } from 'next/navigation'

// Public organiser pages (login, create account) share the attendee-style header
export default async function PublicOrgLayout({ children }: { children: React.ReactNode }) {
  if (await hasOrganiserSession()) redirect('/organiser/home')
  return (
    <>
      <Header />
      {children}
    </>
  )
}
