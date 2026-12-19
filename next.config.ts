import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  // Render metadata in the document head for crawlers and social previews.
  htmlLimitedBots: /.*/,
  serverExternalPackages: ['@libsql/client'],
}

export default config
