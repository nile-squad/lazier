/**
 * Git tools — status, diff, and commit operations for agents.
 * gitStatus and gitDiff are read-only (risk 1).
 * gitCommit is high-risk (4) with approval gate.
 */

import { z } from 'zod'
import { Ok, Err } from 'slang-ts'
import type { Action } from 'delta-agents'
import type { DeltaEngine } from '../delta-setup'

const GitStatusSchema = z.object({ cwd: z.string() })
const GitDiffSchema = z.object({ cwd: z.string(), ref: z.string().optional() })
const GitCommitSchema = z.object({ cwd: z.string(), message: z.string() })

export interface GitActions {
  gitStatus: Action<{ cwd: string }>
  gitDiff: Action<{ cwd: string; ref?: string }>
  gitCommit: Action<{ cwd: string; message: string }>
}

/**
 * Create git actions and register them with the delta engine.
 * gitCommit requires approval — commits are irreversible without
 * a human sign-off.
 */
export function createGitActions(delta: DeltaEngine): GitActions {
  const gitStatus = delta.action({
    name: 'git-status',
    description: 'Show working tree status (staged, unstaged, untracked files)',
    schema: GitStatusSchema,
    risk: 1,
    fn: async ({ cwd }: { cwd: string }) => {
      try {
        const proc = Bun.spawn(['git', 'status', '--porcelain', '-b'], { cwd, stdout: 'pipe' })
        const output = await new Response(proc.stdout).text()
        return Ok(output)
      } catch (error) {
        return Err(`Failed to get git status: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  const gitDiff = delta.action({
    name: 'git-diff',
    description: 'Show changes between working tree and index (or a specific ref)',
    schema: GitDiffSchema,
    risk: 1,
    fn: async ({ cwd, ref }: { cwd: string; ref?: string }) => {
      try {
        const args = ['git', 'diff']
        if (ref) args.push(ref)
        const proc = Bun.spawn(args, { cwd, stdout: 'pipe' })
        const output = await new Response(proc.stdout).text()
        return Ok(output)
      } catch (error) {
        return Err(`Failed to get git diff: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  const gitCommit = delta.action({
    name: 'git-commit',
    description: 'Commit staged changes with the given message',
    schema: GitCommitSchema,
    risk: 4,
    requiresApproval: true,
    fn: async ({ cwd, message }: { cwd: string; message: string }) => {
      try {
        const proc = Bun.spawn(['git', 'commit', '-m', message], { cwd })
        await proc.exited
        if (proc.exitCode !== 0) {
          return Err(`Git commit failed with exit code ${proc.exitCode}`)
        }
        return Ok(true)
      } catch (error) {
        return Err(`Failed to commit: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  })

  return { gitStatus, gitDiff, gitCommit }
}
