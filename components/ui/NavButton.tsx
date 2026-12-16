'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

export default function NavButton({ href, children }: { href: string; children: ReactNode }) {
  const path = usePathname()
  const current = path === href
  const active =
    current ||
    (href === '/attendee/home' && path.startsWith('/attendee/')) ||
    (href === '/organiser/home' && path.startsWith('/organiser/event/')) ||
    (href === '/organiser/login' && path === '/organiser/create-account')

  return (
    <Link
      href={href}
      className={active ? 'nav-link active' : 'nav-link'}
      aria-current={current ? 'page' : undefined}
    >
      {children}
    </Link>
  )
}
