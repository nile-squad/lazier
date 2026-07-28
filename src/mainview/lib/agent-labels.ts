/**
 * Agent display names for UI — users think in agents, not models.
 * @see designs/mockups/chat-view.md
 */

import type { AgentName } from '@/shared/types'

export type AgentMeta = {
	display: string
	role: string
}

export const AGENT_META: Record<AgentName, AgentMeta> = {
	lead: { display: 'Lead', role: 'Team Lead' },
	backend: { display: 'Backend', role: 'Backend Engineer' },
	frontend: { display: 'Frontend', role: 'Frontend Engineer' },
	context: { display: 'Context', role: 'Context Agent' },
	qa: { display: 'QA', role: 'QA Engineer' },
}

export function getAgentMeta(name: AgentName): AgentMeta {
	return AGENT_META[name]
}
