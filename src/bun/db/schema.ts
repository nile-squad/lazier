/**
 * Drizzle schema for Lazier registry database.
 * bun:sqlite — single file at ~/.lazier/app.db
 * Holds chat metadata (not messages), workspaces, agent states.
 */

import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const chats = sqliteTable('chats', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  agent: text('agent').notNull(),
  status: text('status').notNull().default('active'),
  workspaceId: text('workspace_id').notNull(),
  isPinned: integer('is_pinned', { mode: 'boolean' }).notNull().default(false),
  isArchived: integer('is_archived', { mode: 'boolean' }).notNull().default(false),
  messageCount: integer('message_count').notNull().default(0),
  lastMessageAt: text('last_message_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const workspaces = sqliteTable('workspaces', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  path: text('path').notNull(),
  lastOpened: text('last_opened').notNull(),
  createdAt: text('created_at').notNull(),
})

export const agentStates = sqliteTable('agent_states', {
  id: text('id').primaryKey(),
  agentName: text('agent_name').notNull(),
  chatId: text('chat_id').notNull().references(() => chats.id),
  checkpointData: text('checkpoint_data', { mode: 'json' }).notNull().default('{}'),
  createdAt: text('created_at').notNull(),
})

export type ChatRow = typeof chats.$inferSelect
export type WorkspaceRow = typeof workspaces.$inferSelect
export type AgentStateRow = typeof agentStates.$inferSelect
