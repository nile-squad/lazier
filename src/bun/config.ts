/**
 * App config — single source of truth for runtime settings.
 * Persisted to ~/.lazier/settings.json. Env vars flow through here,
 * never accessed directly via process.env.
 */

import { z } from 'zod'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { safeTry } from 'slang-ts'

const ConfigSchema = z.object({
  openrouterKey: z.string().optional(),
  workspacePath: z.string().default(''),
  theme: z.enum(['dark', 'light']).default('dark'),
  accentHue: z.number().default(270),
  autoSave: z.boolean().default(true),
  maxBackupAgeDays: z.number().default(30),
  telemetryEnabled: z.boolean().default(false),
  lastView: z.enum(['editor', 'chats', 'git', 'plugins', 'settings']).default('editor'),
})

export type Config = z.infer<typeof ConfigSchema>

const SETTINGS_DIR = resolve(homedir(), '.lazier')
const SETTINGS_FILE = resolve(SETTINGS_DIR, 'settings.json')

let currentConfig: Config = ConfigSchema.parse({})

export function getConfig(): Config {
  return currentConfig
}

export function getConfigPath(): string {
  return SETTINGS_FILE
}

export async function loadConfig(): Promise<void> {
  const result = await safeTry(async () => {
    const file = Bun.file(SETTINGS_FILE)
    const exists = await file.exists()
    if (!exists) return {}
    const text = await file.text()
    return JSON.parse(text)
  })

  if (result.isOk) {
    currentConfig = ConfigSchema.parse(result.value)
  } else {
    currentConfig = ConfigSchema.parse({})
  }
}

export async function saveConfig(): Promise<void> {
  const result = await safeTry(async () => {
    await Bun.write(SETTINGS_FILE, JSON.stringify(currentConfig, null, 2))
  })

  if (!result.isOk) {
    const { logError } = await import('./logger')
    logError({ atFunction: 'saveConfig', data: { error: result.error }, message: 'Failed to save settings' })
  }
}

export async function setConfig(partial: Partial<Config>): Promise<void> {
  currentConfig = ConfigSchema.parse({ ...currentConfig, ...partial })
  await saveConfig()
}
