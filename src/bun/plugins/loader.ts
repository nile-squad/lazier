/**
 * Plugin loader — discovers and loads plugins from ~/.lazier/plugins/{name}.
 * Stub for MVP. Future: dynamic import of plugin manifests + hook registration.
 */

import { readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { logInfo } from '../logger'

export interface PluginManifest {
  name: string
  version: string
  description: string
  main: string
  hooks: string[]
}

const PLUGINS_DIR = resolve(homedir(), '.lazier', 'plugins')

/**
 * Discover installed plugin directories.
 * Returns array of plugin names (directory names).
 */
export async function discoverPlugins(): Promise<string[]> {
  try {
    const entries = await readdir(PLUGINS_DIR, { withFileTypes: true })
    return entries.filter((e) => e.isDirectory()).map((e) => e.name)
  } catch {
    logInfo({ atFunction: 'discoverPlugins', message: 'No plugins directory found (expected for MVP)' })
    return []
  }
}

/**
 * Load a single plugin by name. Reads manifest, registers hooks.
 * Stub: logs intent, returns null until plugin API is finalized.
 */
export async function loadPlugin({ name }: { name: string }): Promise<PluginManifest | null> {
  logInfo({ atFunction: 'loadPlugin', data: { name }, message: 'Plugin loading not yet implemented (MVP stub)' })
  return null
}

/**
 * Load all discovered plugins. Stub for MVP.
 */
export async function loadAllPlugins(): Promise<PluginManifest[]> {
  const names = await discoverPlugins()
  const loaded: PluginManifest[] = []
  for (const name of names) {
    const manifest = await loadPlugin({ name })
    if (manifest) loaded.push(manifest)
  }
  return loaded
}
