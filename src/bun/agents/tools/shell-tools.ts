/**
 * Shell tool — execute commands in the workspace terminal.
 * High-risk (4) — requires human approval before execution.
 * Output is streamed back via the existing shellOutput RPC message.
 */

import { z } from 'zod'
import { Ok, Err } from 'slang-ts'
import type { Action } from 'delta-agents'
import type { DeltaEngine } from '../delta-setup'
import { backupFile } from '../../shell/backup'

const RunCommandSchema = z.object({
  cmd: z.string(),
  cwd: z.string().optional(),
})

export interface ShellActions {
  runCommand: Action<{ cmd: string; cwd?: string }>
}

/**
 * Create shell action and register it with the delta engine.
 * Risk level 4 (high) with requiresApproval — every command execution
 * gates on human sign-off until trust threshold is reached.
 */
export function createShellActions(delta: DeltaEngine): ShellActions {
  const runCommand = delta.action({
    name: 'shell-run-command',
    description: 'Execute a shell command in the workspace. Returns stdout.',
    schema: RunCommandSchema,
    risk: 4,
    requiresApproval: true,
    fn: async ({ cmd, cwd }: { cmd: string; cwd?: string }) => {
      try {
        // Backup files the command might modify (heuristic: cp/mv/touch targets)
        const parts = cmd.split(' ')
        if (['cp', 'mv', 'touch', 'sed', 'tee'].includes(parts[0]) && parts.length > 1) {
          const target = parts[parts.length - 1]
          const fullPath = cwd ? `${cwd}/${target}` : target
          const existing = await Bun.file(fullPath).text().catch(() => null)
          if (existing !== null) {
            backupFile({ path: fullPath, content: existing })
          }
        }

        const proc = Bun.spawn(parts, {
          cwd: cwd ?? process.cwd(),
          stdout: 'pipe',
          stderr: 'pipe',
        })
        const stdout = await new Response(proc.stdout).text()
        const stderr = await new Response(proc.stderr).text()
        await proc.exited

        if (proc.exitCode !== 0) {
          return Err(`Command failed (exit ${proc.exitCode}): ${stderr || stdout}`)
        }
        return Ok(stdout)
      } catch (error) {
        return Err(`Failed to run command "${cmd}": ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  return { runCommand }
}
