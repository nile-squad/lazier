/**
 * Database bootstrap — bun:sqlite + drizzle.
 * Native Bun SQLite, no external native modules.
 * Registry DB at ~/.lazier/app.db. Cross-platform.
 */

import { mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import { migrate } from 'drizzle-orm/bun-sqlite/migrator'
import { safeTry } from 'slang-ts'
import { logError, logInfo } from '../logger'
import * as schema from './schema'

const DATA_DIR = resolve(homedir(), '.lazier')
const DB_PATH = resolve(DATA_DIR, 'app.db')

mkdirSync(DATA_DIR, { recursive: true })

const sqlite = new Database(DB_PATH)
sqlite.exec('PRAGMA journal_mode = WAL')

export const db = drizzle(sqlite, { schema })

const MIGRATIONS_FOLDER = resolve(dirname(fileURLToPath(import.meta.url)), '../drizzle')

/**
 * Run pending migrations. Safe to call multiple times. Idempotent.
 */
export async function initDb(): Promise<void> {
  const result = await safeTry(async () => {
    await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER })
  })

  if (result.isOk) {
    logInfo({ atFunction: 'initDb', data: { path: DB_PATH }, message: 'Database initialized' })
  } else {
    logError({ atFunction: 'initDb', data: { path: DB_PATH, error: result.error }, message: 'Failed to initialize database' })
    throw new Error(`Database initialization failed: ${result.error}`)
  }
}

export { schema }
export { DATA_DIR }
