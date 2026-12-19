import { defineConfig } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const port = process.env.TEST_PORT ?? '3100'
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] }
      : undefined,
  },
  webServer: {
    command: `npm run build-db && npm run ${process.env.TEST_PRODUCTION ? 'start' : 'dev'} -- --port ${port} --hostname 127.0.0.1`,
    url: baseURL,
    timeout: 120000,
    reuseExistingServer: false,
    env: {
      TURSO_DATABASE_URL: '',
      TURSO_AUTH_TOKEN: '',
      VERCEL: '',
      SESSION_SECRET: randomBytes(32).toString('hex'),
      DATABASE_PATH: join(tmpdir(), `tct-e2e-${randomBytes(8).toString('hex')}.db`),
    },
  },
})
