const configuredUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined)

export const siteUrl = configuredUrl ? new URL(configuredUrl) : undefined
export const siteDescription =
  'Discover trading card events, book tickets and organise local tournaments with The Card Table.'

export function canonical(path: string) {
  return siteUrl ? new URL(path, siteUrl).href : undefined
}
