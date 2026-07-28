/**
 * Workspace repository — CRUD for workspaces.
 * All functions return Result. Errors logged with resolving context.
 */

import { safeTry } from 'slang-ts'
import { nanoid } from 'nanoid'
import { eq, desc } from 'drizzle-orm'
import { db } from '..'
import { workspaces } from '../schema'
import { logError } from '../../logger'
import type { Workspace } from '@/shared/types'

interface CreateWorkspaceParams {
  name: string
  path: string
}

function rowToWorkspace(row: typeof workspaces.$inferSelect): Workspace {
  return {
    id: row.id,
    name: row.name,
    path: row.path,
    lastOpened: row.lastOpened,
    createdAt: row.createdAt,
  }
}

/**
 * Create a new workspace. Returns the created workspace.
 */
export async function createWorkspace({ name, path }: CreateWorkspaceParams): Promise<Workspace> {
  const result = await safeTry(async () => {
    const id = nanoid()
    const now = new Date().toISOString()
    await db.insert(workspaces).values({ id, name, path, lastOpened: now, createdAt: now })
    return rowToWorkspace({ id, name, path, lastOpened: now, createdAt: now })
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'createWorkspace', data: { name, path, error: result.error }, message: 'Failed to create workspace' })
  throw new Error(`Failed to create workspace: ${result.error}`)
}

/**
 * Get a single workspace by ID. Returns null if not found.
 */
export async function getWorkspace({ id }: { id: string }): Promise<Workspace | null> {
  const result = await safeTry(async () => {
    const rows = await db.select().from(workspaces).where(eq(workspaces.id, id)).limit(1)
    return rows[0] ? rowToWorkspace(rows[0]) : null
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'getWorkspace', data: { id, error: result.error }, message: 'Failed to get workspace' })
  throw new Error(`Failed to get workspace: ${result.error}`)
}

/**
 * List all workspaces, most recently opened first.
 */
export async function listWorkspaces(): Promise<Workspace[]> {
  const result = await safeTry(async () => {
    const rows = await db.select().from(workspaces).orderBy(desc(workspaces.lastOpened))
    return rows.map(rowToWorkspace)
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'listWorkspaces', data: { error: result.error }, message: 'Failed to list workspaces' })
  throw new Error(`Failed to list workspaces: ${result.error}`)
}

/**
 * Update a workspace's lastOpened timestamp to now.
 */
export async function updateLastOpened({ id }: { id: string }): Promise<Workspace> {
  const result = await safeTry(async () => {
    const now = new Date().toISOString()
    await db.update(workspaces).set({ lastOpened: now }).where(eq(workspaces.id, id))
    const rows = await db.select().from(workspaces).where(eq(workspaces.id, id)).limit(1)
    if (!rows[0]) throw new Error('Workspace not found')
    return rowToWorkspace(rows[0])
  })

  if (result.isOk) return result.value
  logError({ atFunction: 'updateLastOpened', data: { id, error: result.error }, message: 'Failed to update workspace lastOpened' })
  throw new Error(`Failed to update workspace: ${result.error}`)
}
