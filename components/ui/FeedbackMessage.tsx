export default function FeedbackMessage({
  message,
  type = 'error',
}: {
  message?: string
  type?: 'success' | 'error'
}) {
  if (!message) return null
  return (
    <p role={type === 'error' ? 'alert' : 'status'} className={`${type}-message`}>
      {message}
    </p>
  )
}
