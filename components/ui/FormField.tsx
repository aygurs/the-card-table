import type { ComponentProps } from 'react'
import styles from './FormField.module.css'

type Props = ComponentProps<'input'> & { label: string; error?: string; id: string; multiline?: boolean }

export default function FormField({ label, error, id, multiline, ...props }: Props) {
  const accessibility = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby':
      [props['aria-describedby'], error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  }
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          {...accessibility}
          name={props.name}
          defaultValue={props.defaultValue}
          required={props.required}
          maxLength={props.maxLength}
          autoComplete={props.autoComplete}
        />
      ) : (
        <input {...props} {...accessibility} />
      )}
      {error && (
        <p className="error-text" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
