import Link from 'next/link'
import styles from './Button.module.css'
import PendingContent from './PendingContent'
import PendingLinkContent from './PendingLinkContent'
import type { ComponentProps, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'success' | 'danger'

type ButtonProps = ComponentProps<'button'> & { variant?: Variant; pending?: boolean }
type LinkButtonProps = {
  href: string
  children: ReactNode
  variant?: Variant
  current?: boolean
  ariaLabel?: string
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  pending = false,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      disabled={pending || disabled}
      aria-busy={pending || undefined}
      className={`${styles.button} ${styles[variant] ?? ''} ${className}`.trim()}
    >
      <PendingContent pending={pending}>{children}</PendingContent>
    </button>
  )
}

export function LinkButton({ href, children, variant = 'primary', current, ariaLabel }: LinkButtonProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-current={current ? 'page' : undefined}
      className={`${styles.button} ${styles[variant] ?? ''}`}
    >
      <PendingLinkContent>{children}</PendingLinkContent>
    </Link>
  )
}
