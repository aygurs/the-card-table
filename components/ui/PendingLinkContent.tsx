'use client'

import { useLinkStatus } from 'next/link'
import type { ReactNode } from 'react'
import PendingContent from './PendingContent'

export default function PendingLinkContent({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus()
  return <PendingContent pending={pending}>{children}</PendingContent>
}
