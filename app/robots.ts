import type { MetadataRoute } from 'next'
import { canonical } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === 'preview') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/organiser/' },
    sitemap: canonical('/sitemap.xml'),
  }
}
