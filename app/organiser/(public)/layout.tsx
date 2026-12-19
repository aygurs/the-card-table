import type { Metadata } from 'next'
import Header from '@/components/Header'
import { hasOrganiserSession } from '@/lib/session'
import { redirect } from 'next/navigation'

// Public organiser pages (login, create account) share the attendee-style header
export const metadata: Metadata = { title: 'Organiser', robots: { index: false, follow: false } }

export default async function PublicOrgLayout({ children }: { children: React.ReactNode }) {
  if (await hasOrganiserSession()) redirect('/organiser/home')
  return (
    <>
      <Header />
      {children}
    </>
  )
}
