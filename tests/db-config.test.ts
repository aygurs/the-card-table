import { describe, expect, it } from 'vitest'
import { databaseConfig } from '@/lib/db-config.mjs'

describe('database configuration', () => {
  it('uses the local file by default', () => {
    expect(databaseConfig({}).url).toMatch(/^file:.*database\.db$/)
    expect(databaseConfig({ DATABASE_PATH: 'custom.db' }).url).toMatch(/custom\.db$/)
  })

  it('uses Turso when both credentials are provided', () => {
    expect(
      databaseConfig({ TURSO_DATABASE_URL: 'libsql://example.turso.io', TURSO_AUTH_TOKEN: 'token' }),
    ).toEqual({ url: 'libsql://example.turso.io', authToken: 'token' })
  })

  it.each([
    { VERCEL: '1' },
    { TURSO_AUTH_TOKEN: 'token' },
    { TURSO_DATABASE_URL: 'libsql://example.turso.io' },
  ])('fails rather than falling back to a local database for %j', (env) =>
    expect(() => databaseConfig(env)).toThrow('Set both'),
  )

  it('rejects insecure remote URLs', () => {
    expect(() =>
      databaseConfig({ TURSO_DATABASE_URL: 'http://example.com', TURSO_AUTH_TOKEN: 'token' }),
    ).toThrow('secure')
  })
})
