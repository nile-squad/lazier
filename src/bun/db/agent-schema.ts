/**
 * Drizzle schema for per-agent memory databases.
 * Each agent gets its own file at ~/.lazier/agents/{agent_name}.db
 * Stores learned patterns, codebase knowledge, preferences.
 */

import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core'

export const memories = sqliteTable('memories', {
  id: text('id').primaryKey(),
  agentName: text('agent_name').notNull(),
  type: text('type').notNull(),
  content: text('content').notNull(),
  weight: real('weight').notNull().default(1.0),
  context: text('context'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export type MemoryRow = typeof memories.$inferSelect
