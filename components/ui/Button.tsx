import Link from 'next/link'
import styles from './Button.module.css'
import type { ComponentProps, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'success' | 'danger'

type ButtonProps = ComponentProps<'button'> & { variant?: Variant }
type LinkButtonProps = {
  href: string
  children: ReactNode
  variant?: Variant
  current?: boolean
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return <button {...props} className={`${styles.button} ${styles[variant] ?? ''} ${className}`.trim()} />
}

export function LinkButton({ href, children, variant = 'primary', current }: LinkButtonProps) {
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`${styles.button} ${styles[variant] ?? ''}`}
    >
      {children}
    </Link>
  )
}
