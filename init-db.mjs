import nextEnv from '@next/env'
import { createClient } from '@libsql/client'
import { readFile } from 'node:fs/promises'
import { databaseConfig } from './lib/db-config.mjs'

nextEnv.loadEnvConfig(process.cwd())
const db = createClient(databaseConfig())
try {
  const schema = await readFile(new URL('./db_schema.sql', import.meta.url), 'utf8')
  await db.executeMultiple(schema)
  console.log('Database initialised successfully.')
} catch (error) {
  console.error('Database initialisation failed:', error)
  process.exitCode = 1
} finally {
  db.close()
}
