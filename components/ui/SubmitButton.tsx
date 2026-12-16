'use client'

import { useFormStatus } from 'react-dom'
import { Button } from './Button'
import type { ComponentProps } from 'react'

export default function SubmitButton({ children, disabled, ...props }: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus()
  return (
    <Button {...props} type="submit" disabled={pending || disabled} aria-disabled={pending || disabled}>
      {pending ? 'Please wait…' : children}
    </Button>
  )
}
