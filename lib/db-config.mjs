import path from 'node:path'
import { pathToFileURL } from 'node:url'

// The application and schema setup use exactly the same configuration.
/** @param {Record<string, string | undefined>} env */
export function databaseConfig(env = process.env) {
  if (env.TURSO_DATABASE_URL || env.TURSO_AUTH_TOKEN || env.VERCEL) {
    if (!env.TURSO_DATABASE_URL || !env.TURSO_AUTH_TOKEN) {
      throw new Error('Set both TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to use Turso.')
    }
    if (!/^(libsql|https|wss):\/\//i.test(env.TURSO_DATABASE_URL)) {
      throw new Error('TURSO_DATABASE_URL must be a secure remote database URL.')
    }
    return { url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN }
  }

  return {
    url: pathToFileURL(path.resolve(env.DATABASE_PATH || 'database.db')).href,
    timeout: 5000,
  }
}
