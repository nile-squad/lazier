/**
 * Chat repository — CRUD operations for chats table.
 * All functions return Result. Errors are logged with resolving context.
 */

import { safeTry } from 'slang-ts'
import { nanoid } from 'nanoid'
import { eq, desc, and } from 'drizzle-orm'
import { db } from '..'
import { chats } from '../schema'
import { logError } from '../../logger'
import type { Chat, ChatStatus, AgentName } from '@/shared/types'

interface CreateChatParams {
  title: string
  agent: AgentName
  workspaceId: string
}

interface UpdateChatParams {
  id: string
  title?: string
  agent?: AgentName
  status?: ChatStatus
}

function rowToChat(row: typeof chats.$inferSelect): Chat {
  return {
    id: row.id,
    title: row.title,
    agent: row.agent as AgentName,
    status: row.status as ChatStatus,
    workspaceId: row.workspaceId,
    isPinned: row.isPinned,
    isArchived: row.isArchived,
    messageCount: row.messageCount,
    lastMessageAt: row.lastMessageAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

/**
 * Create a new chat. Returns the created chat on success.
 */
export async function createChat({ title, agent, workspaceId }: CreateChatParams): Promise<Chat> {
  const result = await safeTry(async () => {
    const now = new Date().toISOString()
    const id = nanoid()
    await db.insert(chats).values({ id, title, agent, status: 'active', workspaceId, messageCount: 0, lastMessageAt: null, createdAt: now, updatedAt: now })
    return rowToChat({ id, title, agent, status: 'active', workspaceId, isPinned: false, isArchived: false, messageCount: 0, lastMessageAt: null, createdAt: now, updatedAt: now })
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'createChat', data: { title, agent, workspaceId, error: result.error }, message: 'Failed to create chat' })
  throw new Error(`Failed to create chat: ${result.error}`)
}

/**
 * Get a single chat by ID. Returns null if not found.
 */
export async function getChat({ id }: { id: string }): Promise<Chat | null> {
  const result = await safeTry(async () => {
    const rows = await db.select().from(chats).where(eq(chats.id, id)).limit(1)
    return rows[0] ? rowToChat(rows[0]) : null
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'getChat', data: { id, error: result.error }, message: 'Failed to get chat' })
  throw new Error(`Failed to get chat: ${result.error}`)
}

/**
 * List chats for a workspace. Pinned first, then by updatedAt descending.
 * Archived chats excluded by default.
 */
export async function listChats({ workspaceId, includeArchived = false }: { workspaceId: string; includeArchived?: boolean }): Promise<Chat[]> {
  const result = await safeTry(async () => {
    const conditions = includeArchived
      ? eq(chats.workspaceId, workspaceId)
      : and(eq(chats.workspaceId, workspaceId), eq(chats.isArchived, false))
    const rows = await db.select().from(chats).where(conditions).orderBy(desc(chats.isPinned), desc(chats.updatedAt))
    return rows.map(rowToChat)
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'listChats', data: { workspaceId, error: result.error }, message: 'Failed to list chats' })
  throw new Error(`Failed to list chats: ${result.error}`)
}

/**
 * Update chat fields. Automatically bumps updatedAt.
 */
export async function updateChat({ id, ...updates }: UpdateChatParams): Promise<Chat> {
  const result = await safeTry(async () => {
    const now = new Date().toISOString()
    await db.update(chats).set({ ...updates, updatedAt: now }).where(eq(chats.id, id))
    const rows = await db.select().from(chats).where(eq(chats.id, id)).limit(1)
    if (!rows[0]) throw new Error('Chat not found after update')
    return rowToChat(rows[0])
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'updateChat', data: { id, error: result.error }, message: 'Failed to update chat' })
  throw new Error(`Failed to update chat: ${result.error}`)
}

/**
 * Archive a chat — soft delete. Sets isArchived=true and status='completed'.
 * Chat remains in DB but hidden from default lists.
 */
export async function archiveChat({ id }: { id: string }): Promise<Chat> {
  const result = await safeTry(async () => {
    const now = new Date().toISOString()
    await db.update(chats).set({ isArchived: true, status: 'completed', updatedAt: now }).where(eq(chats.id, id))
    const rows = await db.select().from(chats).where(eq(chats.id, id)).limit(1)
    if (!rows[0]) throw new Error('Chat not found')
    return rowToChat(rows[0])
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'archiveChat', data: { id, error: result.error }, message: 'Failed to archive chat' })
  throw new Error(`Failed to archive chat: ${result.error}`)
}

/**
 * Pin or unpin a chat. Pinned chats sort to the top.
 */
export async function pinChat({ id, isPinned }: { id: string; isPinned: boolean }): Promise<Chat> {
  const result = await safeTry(async () => {
    const now = new Date().toISOString()
    await db.update(chats).set({ isPinned, updatedAt: now }).where(eq(chats.id, id))
    const rows = await db.select().from(chats).where(eq(chats.id, id)).limit(1)
    if (!rows[0]) throw new Error('Chat not found')
    return rowToChat(rows[0])
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'pinChat', data: { id, isPinned, error: result.error }, message: 'Failed to pin chat' })
  throw new Error(`Failed to pin chat: ${result.error}`)
}

/**
 * Hard delete a chat. Messages remain (orphaned) unless cascaded manually.
 */
export async function deleteChat({ id }: { id: string }): Promise<void> {
  const result = await safeTry(async () => {
    await db.delete(chats).where(eq(chats.id, id))
  })

  if (result.isOk) return
  logError({ atFunction: 'deleteChat', data: { id, error: result.error }, message: 'Failed to delete chat' })
  throw new Error(`Failed to delete chat: ${result.error}`)
}
