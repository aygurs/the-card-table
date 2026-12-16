import '@fontsource-variable/inter'
import 'lenis/dist/lenis.css'
import PageMotion from '@/components/PageMotion'
import type { Metadata } from 'next'
import '@/styles/tokens.css'
import '@/styles/globals.css'
import '@/styles/navigation.css'
import '@/styles/landing.css'
import '@/styles/layout.css'
import '@/styles/forms.css'

export const metadata: Metadata = {
  title: 'The Card Table',
  description: 'Trading card event platform for organisers and attendees.',
  icons: { icon: '/media/tct-mark.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {children}
        <PageMotion />
      </body>
    </html>
  )
}
