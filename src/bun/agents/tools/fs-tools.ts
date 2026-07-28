/**
 * Filesystem tools — read, write, and list operations for agents.
 * All operations route through the bun main process filesystem.
 * No delete — trash is handled via the RPC trashFile handler.
 */

import { z } from 'zod'
import { Ok, Err } from 'slang-ts'
import type { Action, Result } from 'delta-agents'
import type { DeltaEngine } from '../delta-setup'
import { backupFile } from '../../shell/backup'

const ReadFileSchema = z.object({ path: z.string() })
const WriteFileSchema = z.object({ path: z.string(), content: z.string() })
const ListFilesSchema = z.object({ path: z.string() })

export interface FsActions {
  readFile: Action<{ path: string }>
  writeFile: Action<{ path: string; content: string }>
  listFiles: Action<{ path: string }>
}

/**
 * Create filesystem actions and register them with the delta engine.
 * writeFile is medium-risk (2) — mutates workspace state.
 * readFile and listFiles are low-risk (1) — read-only.
 */
export function createFsActions(delta: DeltaEngine): FsActions {
  const readFile = delta.action({
    name: 'fs-read-file',
    description: 'Read the full text content of a file at the given path',
    schema: ReadFileSchema,
    risk: 1,
    fn: async ({ path }: { path: string }) => {
      try {
        const text = await Bun.file(path).text()
        return Ok(text)
      } catch (error) {
        return Err(`Failed to read file ${path}: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  const writeFile = delta.action({
    name: 'fs-write-file',
    description: 'Write content to a file at the given path, creating it if it does not exist',
    schema: WriteFileSchema,
    risk: 2,
    requiresApproval: true,
    fn: async ({ path, content }: { path: string; content: string }) => {
      try {
        // Backup current file before overwriting
        const existing = await Bun.file(path).text().catch(() => null)
        if (existing !== null) {
          backupFile({ path, content: existing })
        }
        await Bun.write(path, content)
        return Ok(true)
      } catch (error) {
        return Err(`Failed to write file ${path}: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  const listFiles = delta.action({
    name: 'fs-list-files',
    description: 'List files and directories at the given path',
    schema: ListFilesSchema,
    risk: 1,
    fn: async ({ path }: { path: string }) => {
      try {
        const proc = Bun.spawn(['ls', '-la', path], { stdout: 'pipe' })
        const output = await new Response(proc.stdout).text()
        return Ok(output)
      } catch (error) {
        return Err(`Failed to list directory ${path}: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  return { readFile, writeFile, listFiles }
}

export type { Result }

