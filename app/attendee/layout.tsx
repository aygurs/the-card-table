import Header from '@/components/Header'

// Wraps all /attendee/* pages with the attendee navigation header
export default function AttendeeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
    </>
  )
}
