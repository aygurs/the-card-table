import '@fontsource-variable/inter'
import 'lenis/dist/lenis.css'
import PageMotion from '@/components/PageMotion'
import type { Metadata } from 'next'
import { siteUrl, siteDescription } from '@/lib/site'
import '@/styles/tokens.css'
import '@/styles/globals.css'
import '@/styles/navigation.css'
import '@/styles/landing.css'
import '@/styles/layout.css'
import '@/styles/forms.css'

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: 'The Card Table', template: '%s | The Card Table' },
  description: siteDescription,
  openGraph: {
    type: 'website',
    siteName: 'The Card Table',
    title: 'The Card Table',
    description: siteDescription,
    locale: 'en_GB',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Card Table',
    description: siteDescription,
  },
  robots: process.env.VERCEL_ENV === 'preview' ? { index: false, follow: false } : undefined,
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
