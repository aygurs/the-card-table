import sqlite from 'sqlite3'
const sqlite3 = sqlite.verbose()
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const db = new sqlite3.Database(process.env.DATABASE_PATH || './database.db', (err) => {
  if (err) {
    console.error(err)
    process.exit(1)
  }
})

const schema = fs.readFileSync(path.join(__dirname, 'db_schema.sql'), 'utf8')

db.exec(schema, (err) => {
  if (err) {
    console.error('Error executing schema:', err)
    process.exit(1)
  } else {
    console.log('Database initialized successfully!')
    db.close()
  }
})
