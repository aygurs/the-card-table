import 'server-only'
import { createClient, type Client, type Transaction, type InArgs } from '@libsql/client'
import { databaseConfig } from './db-config.mjs'

export type Queryable = Client | Transaction
let client: Client | undefined
let localQueue: Promise<unknown> = Promise.resolve()
let local = false

export function getDb() {
  if (!client) {
    const config = databaseConfig()
    local = config.url.startsWith('file:')
    client = createClient(config)
  }
  return client
}

// Convert driver rows to plain objects before passing them to React.
export async function queryAll<T>(db: Queryable, sql: string, args: InArgs = []): Promise<T[]> {
  const result = await db.execute({ sql, args })
  return result.rows.map(
    (row) => Object.fromEntries(result.columns.map((column) => [column, row[column]])) as T,
  )
}

export async function queryOne<T = Record<string, unknown>>(
  db: Queryable,
  sql: string,
  args: InArgs = [],
): Promise<T | undefined> {
  return (await queryAll<T>(db, sql, args))[0]
}

// The local driver is synchronous under the hood. Queue local writes so a
// second request cannot block the event loop while the first holds a lock.
function queueLocalWrite<T>(operation: () => Promise<T>): Promise<T> {
  const result = localQueue.then(operation)
  localQueue = result.catch(() => {})
  return result
}

export function execute(db: Queryable, sql: string, args: InArgs = []) {
  const operation = () => db.execute({ sql, args })
  return local && db === client ? queueLocalWrite(operation) : operation()
}

export async function withTransaction<T>(operation: (db: Transaction) => Promise<T>): Promise<T> {
  const db = getDb()
  async function run() {
    // A write transaction acquires the write lock before reading ticket stock.
    const transaction = await db.transaction('write')
    try {
      const result = await operation(transaction)
      await transaction.commit()
      return result
    } catch (error) {
      if (!transaction.closed) await transaction.rollback()
      throw error
    } finally {
      transaction.close()
    }
  }
  return local ? queueLocalWrite(run) : run()
}
