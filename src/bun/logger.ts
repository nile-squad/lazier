/**
 * Structured logging via pino.
 * Used across bun main process. View-side logs go to console.
 * Respects telemetry opt-in from config.
 */

import pino from 'pino'
import { getConfig } from './config'

export const logger = pino({
  level: 'info',
  transport: {
    target: 'pino-pretty',
    options: { colorize: true, ignore: 'pid,hostname' },
  },
})

export interface LogContext {
  atFunction: string
  data?: Record<string, unknown>
  message: string
}

export function logInfo(ctx: LogContext): void {
  logger.info(ctx.data || {}, ctx.message)
}

export function logError(ctx: LogContext): void {
  logger.error(ctx.data || {}, ctx.message)
}

export function logWarn(ctx: LogContext): void {
  logger.warn(ctx.data || {}, ctx.message)
}

export function shouldSendTelemetry(): boolean {
  return getConfig().telemetryEnabled
}
