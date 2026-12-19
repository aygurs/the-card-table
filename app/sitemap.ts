import type { MetadataRoute } from 'next'
import { canonical } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  // Only list public, stable pages. User-submitted demo events are not indexed.
  return ['/', '/attendee/home'].flatMap((path) => {
    const url = canonical(path)
    return url ? [{ url }] : []
  })
}
