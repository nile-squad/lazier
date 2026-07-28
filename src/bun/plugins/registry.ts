/**
 * Hook registry for the plugin system.
 * Plugins register handlers that run at specific hook points.
 * Used by loader.ts to wire plugin hooks into the app lifecycle.
 */

export type HookName =
  | 'agent:beforeRun'
  | 'agent:afterRun'
  | 'file:onSave'
  | 'shell:onExecute'
  | 'git:onCommit'

export type HookHandler<T = unknown> = (payload: T) => T | void

interface HookEntry {
  handler: HookHandler
  pluginName: string
}

const hooks = new Map<HookName, HookEntry[]>()

/**
 * Register a handler for a named hook point.
 * @example registerHook({ name: 'file:onSave', handler: validateLint, pluginName: 'linter' })
 */
export function registerHook({ name, handler, pluginName }: { name: HookName; handler: HookHandler; pluginName: string }): void {
  const existing = hooks.get(name) ?? []
  existing.push({ handler, pluginName })
  hooks.set(name, existing)
}

/**
 * Run all handlers for a hook point, passing payload through each.
 * Handlers run in registration order. Each receives the previous return value.
 */
export function runHooks<T>({ name, payload }: { name: HookName; payload: T }): T {
  const entries = hooks.get(name) ?? []
  let result = payload
  for (const entry of entries) {
    const output = entry.handler(result)
    if (output !== undefined) result = output as T
  }
  return result
}

/** Remove all handlers for a hook point. Mainly for testing. */
export function clearHooks({ name }: { name: HookName }): void {
  hooks.delete(name)
}
