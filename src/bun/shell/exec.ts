/**
 * Shell execution — spawn commands with stdout/stderr capture and timeout.
 * Factory pattern: returns plain object with execCommand method.
 * All errors logged with resolving context (cmd, cwd, timeout).
 */

import { safeTry } from 'slang-ts'
import { logError } from '../logger'

export interface ExecParams {
  cmd: string
  cwd: string
  timeout?: number
}

export interface ExecResult {
  stdout: string
  stderr: string
  exitCode: number
  timedOut: boolean
}

const DEFAULT_TIMEOUT_MS = 30000

/**
 * Spawn a shell command, capture output, enforce timeout.
 * Splits cmd on spaces — no shell interpolation. Use explicit args for complex commands.
 * Returns ExecResult on success. exitCode is -1 if killed by timeout.
 */
export function createShellExec() {
  async function execCommand({ cmd, cwd, timeout = DEFAULT_TIMEOUT_MS }: ExecParams): Promise<ExecResult> {
    const result = await safeTry(async () => {
      const parts = cmd.split(' ').filter(Boolean)
      if (parts.length === 0) {
        throw new Error('Empty command')
      }

      const proc = Bun.spawn(parts, {
        cwd,
        stdout: 'pipe',
        stderr: 'pipe',
      })

      let timedOut = false
      const timeoutId = setTimeout(() => {
        timedOut = true
        proc.kill()
      }, timeout)

      const stdout = await new Response(proc.stdout).text()
      const stderr = await new Response(proc.stderr).text()
      await proc.exited
      clearTimeout(timeoutId)

      if (timedOut) {
        logError({
          atFunction: 'execCommand',
          data: { cmd, cwd, timeout },
          message: 'Command timed out',
        })
        return { stdout, stderr, exitCode: -1, timedOut: true }
      }

      if (proc.exitCode !== 0) {
        logError({
          atFunction: 'execCommand',
          data: { cmd, cwd, exitCode: proc.exitCode, stderr },
          message: 'Command exited with non-zero code',
        })
      }

      return { stdout, stderr, exitCode: proc.exitCode ?? 0, timedOut: false }
    })

    if (result.isOk) return result.value

    logError({
      atFunction: 'execCommand',
      data: { cmd, cwd, timeout, error: result.error },
      message: 'Failed to execute command',
    })
    throw new Error(result.error)
  }

  return { execCommand }
}
