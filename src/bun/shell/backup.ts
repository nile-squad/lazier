/**
 * Backup system — filesystem-only file snapshots before agent edits.
 * Backs up files to ~/.lazier/backups/ with timestamped names.
 * No DB rows — backups live as files on disk.
 * Evicts old backups by age (configurable, default 30 days).
 */

import { mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { logError, logInfo } from '../logger'
import { getConfig } from '../config'

const BACKUPS_DIR = resolve(homedir(), '.lazier', 'backups')

mkdirSync(BACKUPS_DIR, { recursive: true })

/**
 * Create a backup copy of a file before modification.
 * Returns the backup file path.
 */
export function backupFile({ path, content }: { path: string; content: string }): string {
  try {
    const fileName = path.split('/').pop() ?? 'file'
    const dirPart = path.split('/').slice(1, -1).join('__')
    const timestamp = Date.now()
    const backupName = `${timestamp}-${dirPart ? dirPart + '__' : ''}${fileName}`
    const backupPath = resolve(BACKUPS_DIR, backupName)

    const proc = Bun.spawnSync(['mkdir', '-p', BACKUPS_DIR])
    if (proc.exitCode !== 0) throw new Error('Failed to create backups dir')

    Bun.write(backupPath, content)

    logInfo({ atFunction: 'backupFile', data: { originalPath: path, backupPath }, message: 'File backed up' })
    return backupPath
  } catch (error) {
    logError({ atFunction: 'backupFile', data: { path, error }, message: 'Failed to backup file' })
    return ''
  }
}

/**
 * List all backups as { path, originalPath, createdAt, size }.
 */
export function listBackups(): { path: string; originalPath: string; createdAt: number; size: number }[] {
  try {
    const files = readdirSync(BACKUPS_DIR)
    return files
      .filter(f => !f.startsWith('.'))
      .map(f => {
        const fullPath = resolve(BACKUPS_DIR, f)
        const stat = statSync(fullPath)
        // Extract original path from filename: timestamp-dir__dir__filename
        const match = f.match(/^(\d+)-(.+)$/)
        const timestamp = match ? parseInt(match[1]) : 0
        const originalPath = match ? '/' + match[2].replace(/__/g, '/') : f
        return {
          path: fullPath,
          originalPath,
          createdAt: timestamp,
          size: stat.size,
        }
      })
      .sort((a, b) => b.createdAt - a.createdAt)
  } catch (error) {
    logError({ atFunction: 'listBackups', data: { error }, message: 'Failed to list backups' })
    return []
  }
}

/**
 * Evict backups older than maxBackupAgeDays from config.
 * Returns count evicted.
 */
export function evictOldBackups(): number {
  try {
    const maxAgeDays = getConfig().maxBackupAgeDays
    const cutoff = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000
    const backups = listBackups()
    let evicted = 0

    for (const backup of backups) {
      if (backup.createdAt < cutoff) {
        unlinkSync(backup.path)
        evicted++
      }
    }

    if (evicted > 0) {
      logInfo({ atFunction: 'evictOldBackups', data: { count: evicted }, message: 'Old backups evicted' })
    }
    return evicted
  } catch (error) {
    logError({ atFunction: 'evictOldBackups', data: { error }, message: 'Failed to evict old backups' })
    return 0
  }
}

/**
 * Clear all backups. Returns count cleared.
 */
export function clearAllBackups(): number {
  try {
    const backups = listBackups()
    for (const backup of backups) {
      unlinkSync(backup.path)
    }
    logInfo({ atFunction: 'clearAllBackups', data: { count: backups.length }, message: 'All backups cleared' })
    return backups.length
  } catch (error) {
    logError({ atFunction: 'clearAllBackups', data: { error }, message: 'Failed to clear backups' })
    return 0
  }
}
