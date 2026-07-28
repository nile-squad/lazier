/**
 * Chat DB manager — per-chat database lifecycle with LRU eviction.
 * Each chat has its own bun:sqlite file at ~/.lazier/chats/{chat_id}.db.
 * Max 5 open at a time. Debounced writes for streaming messages.
 */

import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import { eq, asc } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { logError, logInfo } from '../logger'
import { messages } from './chat-schema'

const MAX_OPEN_CHATS = 5
const WRITE_DEBOUNCE_MS = 200

interface ChatDb {
  db: ReturnType<typeof drizzle>
  lastAccess: number
}

interface PendingWrite {
  chatId: string
  role: string
  content: string
  artifacts: string
  tokens: number
  createdAt: string
  flushTimer: Timer
}

const CHATS_DIR = resolve(homedir(), '.lazier', 'chats')
const ARCHIVE_DIR = resolve(CHATS_DIR, 'archived')

mkdirSync(CHATS_DIR, { recursive: true })
mkdirSync(ARCHIVE_DIR, { recursive: true })

const openDbs = new Map<string, ChatDb>()
const pendingWrites = new Map<string, PendingWrite>()

function getDbPath(chatId: string): string {
  return resolve(CHATS_DIR, `${chatId}.db`)
}

function openChatDb(chatId: string): ChatDb {
  const existing = openDbs.get(chatId)
  if (existing) {
    existing.lastAccess = Date.now()
    return existing
  }

  // Evict least-recently-used if at capacity
  if (openDbs.size >= MAX_OPEN_CHATS) {
    let oldestId: string | null = null
    let oldestTime = Infinity
    for (const [id, entry] of openDbs) {
      if (entry.lastAccess < oldestTime) {
        oldestTime = entry.lastAccess
        oldestId = id
      }
    }
    if (oldestId) {
      closeChatDb(oldestId)
    }
  }

  const sqlite = new Database(getDbPath(chatId))
  sqlite.exec('PRAGMA journal_mode = WAL')
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      artifacts TEXT NOT NULL DEFAULT '[]',
      tokens INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `)

  const entry: ChatDb = { db: drizzle(sqlite), lastAccess: Date.now() }
  openDbs.set(chatId, entry)
  return entry
}

function closeChatDb(chatId: string): void {
  const entry = openDbs.get(chatId)
  if (!entry) return
  // Flush any pending writes first
  const pending = pendingWrites.get(chatId)
  if (pending) {
    clearTimeout(pending.flushTimer)
    pendingWrites.delete(chatId)
    flushWrite(chatId, pending)
  }
  // bun:sqlite Database doesn't have explicit close, just drop reference
  openDbs.delete(chatId)
}

function flushWrite(chatId: string, write: PendingWrite): void {
  try {
    const entry = openChatDb(chatId)
    entry.db.insert(messages).values({
      id: nanoid(),
      chatId,
      role: write.role,
      content: write.content,
      artifacts: write.artifacts,
      tokens: write.tokens,
      createdAt: write.createdAt,
    }).run()
  } catch (error) {
    logError({ atFunction: 'chatManager.flushWrite', data: { chatId, error }, message: 'Failed to flush message write' })
  }
}

export function writeMessage({ chatId, role, content, artifacts = [], tokens = 0 }: {
  chatId: string
  role: string
  content: string
  artifacts?: unknown[]
  tokens?: number
}): void {
  const existing = pendingWrites.get(chatId)
  if (existing) {
    // Accumulate content (streaming)
    clearTimeout(existing.flushTimer)
    existing.content = content
    existing.artifacts = JSON.stringify(artifacts)
    existing.tokens = tokens
    existing.flushTimer = setTimeout(() => {
      pendingWrites.delete(chatId)
      flushWrite(chatId, existing)
    }, WRITE_DEBOUNCE_MS)
  } else {
    const write: PendingWrite = {
      chatId,
      role,
      content,
      artifacts: JSON.stringify(artifacts),
      tokens,
      createdAt: new Date().toISOString(),
      flushTimer: setTimeout(() => {
        pendingWrites.delete(chatId)
        flushWrite(chatId, write)
      }, WRITE_DEBOUNCE_MS),
    }
    pendingWrites.set(chatId, write)
  }
}

export function listMessages(chatId: string): { id: string; chatId: string; role: string; content: string; artifacts: unknown; tokens: number; createdAt: string }[] {
  try {
    const entry = openChatDb(chatId)
    const rows = entry.db.select().from(messages).where(eq(messages.chatId, chatId)).orderBy(asc(messages.createdAt)).all()
    return rows.map(row => ({
      id: row.id,
      chatId: row.chatId,
      role: row.role,
      content: row.content,
      artifacts: row.artifacts,
      tokens: row.tokens,
      createdAt: row.createdAt,
    }))
  } catch (error) {
    logError({ atFunction: 'chatManager.listMessages', data: { chatId, error }, message: 'Failed to list messages' })
    return []
  }
}

export function archiveChat(chatId: string): void {
  closeChatDb(chatId)
  const src = getDbPath(chatId)
  const dest = resolve(ARCHIVE_DIR, `${chatId}.db`)
  try {
    Bun.spawn(['mv', src, dest])
    logInfo({ atFunction: 'chatManager.archiveChat', data: { chatId }, message: 'Chat archived' })
  } catch (error) {
    logError({ atFunction: 'chatManager.archiveChat', data: { chatId, error }, message: 'Failed to archive chat' })
  }
}

export function deleteChat(chatId: string): void {
  closeChatDb(chatId)
  const dbPath = getDbPath(chatId)
  const trashDir = resolve(homedir(), '.lazier', 'trash')
  mkdirSync(trashDir, { recursive: true })
  try {
    Bun.spawn(['mkdir', '-p', trashDir])
    Bun.spawn(['mv', dbPath, resolve(trashDir, `${Date.now()}-${chatId}.db`)])
    logInfo({ atFunction: 'chatManager.deleteChat', data: { chatId }, message: 'Chat deleted' })
  } catch (error) {
    logError({ atFunction: 'chatManager.deleteChat', data: { chatId, error }, message: 'Failed to delete chat' })
  }
}
