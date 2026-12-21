import type { ReactNode } from 'react'
import styles from './Button.module.css'

export default function PendingContent({ children, pending }: { children: ReactNode; pending: boolean }) {
  return (
    <span className={styles.pendingContent} data-pending={pending}>
      <span>{children}</span>
      {pending && <span className={styles.spinner} aria-hidden="true" />}
      <span aria-live="polite" className={styles.visuallyHidden}>
        {pending ? 'Loading…' : ''}
      </span>
    </span>
  )
}
