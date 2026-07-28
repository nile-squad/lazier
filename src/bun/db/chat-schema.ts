/**
 * Drizzle schema for per-chat message databases.
 * Each chat gets its own file at ~/.lazier/chats/{chat_id}.db
 * Contains only messages — lean and fast to open/close.
 */

import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const messages = sqliteTable('messages', {
  id: text('id').primaryKey(),
  chatId: text('chat_id').notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  artifacts: text('artifacts', { mode: 'json' }).notNull().default('[]'),
  tokens: integer('tokens').notNull().default(0),
  createdAt: text('created_at').notNull(),
})

export type MessageRow = typeof messages.$inferSelect
