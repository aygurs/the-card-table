import 'server-only'
import { open } from 'sqlite'
import sqlite3 from 'sqlite3'
import path from 'path'

async function connect() {
  const db = await open({
    filename: process.env.DATABASE_PATH || path.join(process.cwd(), 'database.db'),
    driver: sqlite3.Database,
  })
  await db.run('PRAGMA busy_timeout = 5000')
  await db.run('PRAGMA foreign_keys = ON')
  return db
}

type Database = Awaited<ReturnType<typeof connect>>
let dbPromise: Promise<Database> | undefined

export function getDb() {
  dbPromise ??= connect().catch((error) => {
    dbPromise = undefined
    throw error
  })
  return dbPromise
}

// Each transaction has its own connection so concurrent requests cannot
// accidentally execute statements inside another request's transaction.
export async function withTransaction<T>(operation: (db: Database) => Promise<T>): Promise<T> {
  const db = await connect()
  try {
    await db.exec('BEGIN IMMEDIATE')
    try {
      const result = await operation(db)
      await db.exec('COMMIT')
      return result
    } catch (error) {
      await db.exec('ROLLBACK')
      throw error
    }
  } finally {
    await db.close()
  }
}
