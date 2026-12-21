'use client'

import { useFormStatus } from 'react-dom'
import { Button } from './Button'
import type { ComponentProps } from 'react'

export default function SubmitButton({
  children,
  disabled,
  ...props
}: Omit<ComponentProps<typeof Button>, 'pending'>) {
  const { pending, data } = useFormStatus()
  // Forms can have several submit actions. Only the selected action gets a spinner.
  const isSubmitting = pending && (!props.name || data?.get(props.name) === String(props.value))

  return (
    <Button {...props} type="submit" disabled={pending || disabled} pending={isSubmitting}>
      {children}
    </Button>
  )
}
