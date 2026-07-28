/**
 * Delta engine setup — creates and configures the delta-agents runtime
 * for Lazier. Wires OpenRouter endpoint, per-agent models, and custom
 * search/docs tools into a single engine instance.
 */

import { createDeltaEngine, createInMemoryStore } from 'delta-agents'
import type { DeltaEngine, Tool } from 'delta-agents'
import { getConfig } from '../config'
import { logInfo } from '../logger'
import { createSearchTools } from './tools/search-tools'
import { createDocsTools } from './tools/docs-tools'

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'

export type { DeltaEngine }

export interface DeltaSetup {
  delta: DeltaEngine
  isConfigured: boolean
}

/**
 * Create and configure the delta-agents engine for Lazier.
 * Uses OpenRouter as the OpenAI-compatible endpoint with per-agent models.
 * Falls back to unconfigured state (isConfigured=false) when API key is missing
 * so the app can still launch — sends will fail gracefully at runtime.
 */
export async function createDeltaSetup(): Promise<DeltaSetup> {
  const config = getConfig()
  const isConfigured = Boolean(config.openrouterKey)

  if (!isConfigured) {
    logInfo({ atFunction: 'createDeltaSetup', message: 'OpenRouter key not configured — engine will run unconfigured' })
  }

  const searchTools = createSearchTools()
  const docsTools = createDocsTools()
  const allTools: Tool[] = [...searchTools, ...docsTools]

  const delta = await createDeltaEngine({
    endpoint: OPENROUTER_BASE_URL,
    apiKey: config.openrouterKey,
    store: createInMemoryStore(),
    models: [
      { name: 'lead', model: 'google/gemini-2.5-pro', default: true },
      { name: 'backend', model: 'anthropic/claude-sonnet-4' },
      { name: 'frontend', model: 'moonshotai/kimi-k2.5' },
      { name: 'context', model: 'stepfun/step-3.5-flash' },
      { name: 'qa', model: 'moonshotai/kimi-k2.5' },
    ],
    tools: { custom: allTools },
    maxStepsPerTask: 50,
  })

  logInfo({ atFunction: 'createDeltaSetup', data: { isConfigured, modelCount: 5, toolCount: allTools.length }, message: 'Delta engine initialized' })

  return { delta, isConfigured }
}
