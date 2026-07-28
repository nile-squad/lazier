/**
 * Filesystem operations — read, write, list, search, trash.
 * Factory pattern: returns plain object with fs methods.
 * Trash moves to ~/.lazier/trash/ with timestamp — never rm.
 * Search uses @ff-labs/fff-bun for fuzzy file finding.
 */

import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { safeTry } from 'slang-ts'
import { logError } from '../logger'
import type { DirEntry } from '@/shared/types'

export interface ReadFileParams {
  path: string
}

export interface WriteFileParams {
  path: string
  content: string
}

export interface ListDirParams {
  path: string
}

export interface SearchFilesParams {
  query: string
  cwd: string
}

export interface TrashFileParams {
  path: string
}

const TRASH_DIR = resolve(homedir(), '.lazier', 'trash')

function parseLsOutput(output: string, basePath: string): DirEntry[] {
  const lines = output.split('\n').slice(1)
  const entries: DirEntry[] = []

  for (const line of lines) {
    if (!line.trim()) continue
    const match = line.match(/^([dl-][rwxst-]{9})\s+\d+\s+\S+\s+\S+\s+(\d+)\s+\S+\s+\d+\s+[\d:]+\s+(.+)$/)
    if (!match) continue
    const [, perms, size, name] = match
    if (name === '.' || name === '..') continue
    entries.push({
      name,
      path: `${basePath}/${name}`,
      isDir: perms.startsWith('d'),
      size: Number(size),
    })
  }

  return entries
}

/**
 * Create fs operations object.
 * All methods return Result types. Errors logged with path context.
 */
export function createShellFs() {
  async function readFile({ path }: ReadFileParams): Promise<string> {
    const result = await safeTry(async () => await Bun.file(path).text())
    if (result.isOk) return result.value
    logError({ atFunction: 'readFile', data: { path, error: result.error }, message: 'Failed to read file' })
    throw new Error(result.error)
  }

  async function writeFile({ path, content }: WriteFileParams): Promise<void> {
    const result = await safeTry(async () => {
      await Bun.write(path, content)
    })
    if (result.isOk) return
    logError({ atFunction: 'writeFile', data: { path, error: result.error }, message: 'Failed to write file' })
    throw new Error(result.error)
  }

  async function listDir({ path }: ListDirParams): Promise<DirEntry[]> {
    const result = await safeTry(async () => {
      const proc = Bun.spawn(['ls', '-la', path], { stdout: 'pipe' })
      const output = await new Response(proc.stdout).text()
      return parseLsOutput(output, path)
    })
    if (result.isOk) return result.value
    logError({ atFunction: 'listDir', data: { path, error: result.error }, message: 'Failed to list directory' })
    throw new Error(result.error)
  }

  async function searchFiles({ query, cwd }: SearchFilesParams): Promise<string[]> {
    const result = await safeTry(async () => {
      const { FileFinder } = await import('@ff-labs/fff-bun')
      const finder = FileFinder.create({ basePath: cwd })
      if (!finder.ok) throw new Error(finder.error)
      await finder.value.waitForScan(5000)
      const search = finder.value.fileSearch(query)
      if (!search.ok) throw new Error(search.error)
      return search.value.items.map((item: { relativePath: string }) => item.relativePath)
    })
    if (result.isOk) return result.value
    logError({ atFunction: 'searchFiles', data: { query, cwd, error: result.error }, message: 'Failed to search files' })
    throw new Error(result.error)
  }

  async function trashFile({ path }: TrashFileParams): Promise<void> {
    const result = await safeTry(async () => {
      const mkdirProc = await Bun.spawn(['mkdir', '-p', TRASH_DIR])
      await mkdirProc.exited

      const fileName = path.split('/').pop() ?? 'file'
      const dest = `${TRASH_DIR}/${Date.now()}-${fileName}`
      const mvProc = await Bun.spawn(['mv', path, dest])
      await mvProc.exited
    })
    if (result.isOk) return
    logError({ atFunction: 'trashFile', data: { path, error: result.error }, message: 'Failed to trash file' })
    throw new Error(result.error)
  }

  return { readFile, writeFile, listDir, searchFiles, trashFile }
}
