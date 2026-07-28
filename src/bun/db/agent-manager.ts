/**
 * Agent memory manager — per-agent database lifecycle with LRU eviction.
 * Each agent has its own bun:sqlite file at ~/.lazier/agents/{agent_name}.db.
 * Stores learned patterns, codebase knowledge, preferences.
 * Max 3 open at a time (fewer agents than chats).
 */

import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import { eq, desc } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { logError, logInfo } from '../logger'
import { memories } from './agent-schema'

const MAX_OPEN_AGENTS = 3

interface AgentDb {
  db: ReturnType<typeof drizzle>
  lastAccess: number
}

const AGENTS_DIR = resolve(homedir(), '.lazier', 'agents')
mkdirSync(AGENTS_DIR, { recursive: true })

const openDbs = new Map<string, AgentDb>()

function getDbPath(agentName: string): string {
  return resolve(AGENTS_DIR, `${agentName}.db`)
}

function openAgentDb(agentName: string): AgentDb {
  const existing = openDbs.get(agentName)
  if (existing) {
    existing.lastAccess = Date.now()
    return existing
  }

  if (openDbs.size >= MAX_OPEN_AGENTS) {
    let oldestId: string | null = null
    let oldestTime = Infinity
    for (const [id, entry] of openDbs) {
      if (entry.lastAccess < oldestTime) {
        oldestTime = entry.lastAccess
        oldestId = id
      }
    }
    if (oldestId) {
      openDbs.delete(oldestId)
    }
  }

  const sqlite = new Database(getDbPath(agentName))
  sqlite.exec('PRAGMA journal_mode = WAL')
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      agent_name TEXT NOT NULL,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      weight REAL NOT NULL DEFAULT 1.0,
      context TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `)

  const entry: AgentDb = { db: drizzle(sqlite), lastAccess: Date.now() }
  openDbs.set(agentName, entry)
  return entry
}

export function addMemory({ agentName, type, content, weight = 1.0, context }: {
  agentName: string
  type: string
  content: string
  weight?: number
  context?: string
}): void {
  try {
    const entry = openAgentDb(agentName)
    const now = new Date().toISOString()
    entry.db.insert(memories).values({
      id: nanoid(),
      agentName,
      type,
      content,
      weight,
      context: context ?? null,
      createdAt: now,
      updatedAt: now,
    }).run()
  } catch (error) {
    logError({ atFunction: 'agentManager.addMemory', data: { agentName, type, error }, message: 'Failed to add memory' })
  }
}

export function getMemories({ agentName, limit = 10 }: {
  agentName: string
  limit?: number
}): { id: string; agentName: string; type: string; content: string; weight: number; context: string | null; createdAt: string; updatedAt: string }[] {
  try {
    const entry = openAgentDb(agentName)
    const rows = entry.db.select().from(memories).where(eq(memories.agentName, agentName)).orderBy(desc(memories.weight)).limit(limit).all()
    return rows.map(row => ({
      id: row.id,
      agentName: row.agentName,
      type: row.type,
      content: row.content,
      weight: row.weight,
      context: row.context,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }))
  } catch (error) {
    logError({ atFunction: 'agentManager.getMemories', data: { agentName, error }, message: 'Failed to get memories' })
    return []
  }
}

export function decayMemories({ agentName, factor = 0.95 }: {
  agentName: string
  factor?: number
}): void {
  try {
    const entry = openAgentDb(agentName)
    const all = entry.db.select().from(memories).where(eq(memories.agentName, agentName)).all()
    const now = new Date().toISOString()
    for (const row of all) {
      entry.db.update(memories).set({ weight: row.weight * factor, updatedAt: now }).where(eq(memories.id, row.id)).run()
    }
    logInfo({ atFunction: 'agentManager.decayMemories', data: { agentName, count: all.length }, message: 'Memories decayed' })
  } catch (error) {
    logError({ atFunction: 'agentManager.decayMemories', data: { agentName, error }, message: 'Failed to decay memories' })
  }
}

export function clearMemories({ agentName }: { agentName: string }): void {
  try {
    const entry = openAgentDb(agentName)
    entry.db.delete(memories).where(eq(memories.agentName, agentName)).run()
    logInfo({ atFunction: 'agentManager.clearMemories', data: { agentName }, message: 'Memories cleared' })
  } catch (error) {
    logError({ atFunction: 'agentManager.clearMemories', data: { agentName, error }, message: 'Failed to clear memories' })
  }
}
