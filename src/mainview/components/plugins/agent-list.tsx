/**
 * Agent list column — searchable agent cards for Plugins view.
 * @see designs/mockups/agents-plugins-view.md
 */

import { useState, useMemo } from 'react'
import { Search3, Filter3, PlusCircle, ChevronRight } from 'reicon-react'
import { LazierLogo } from '../lazier-logo'
import { AGENT_META } from '../../lib/agent-labels'
import { DEFAULT_AGENTS } from './agent-data'
import type { AgentName } from '@/shared/types'

type AgentListProps = {
	selectedAgentName: AgentName | null
	onSelectAgent: (name: AgentName) => void
}

const AGENT_ICONS: Record<AgentName, 'logo' | 'terminal' | 'window' | 'book' | 'qa'> = {
	lead: 'logo',
	backend: 'terminal',
	frontend: 'window',
	context: 'book',
	qa: 'qa',
}

function AgentCardIcon({ agent }: { agent: AgentName }) {
	const kind = AGENT_ICONS[agent]
	if (kind === 'logo') return <LazierLogo className="size-5" />
	return (
		<span className="text-sm font-semibold text-primary">
			{AGENT_META[agent].display.charAt(0)}
		</span>
	)
}

export function AgentList({ selectedAgentName, onSelectAgent }: AgentListProps) {
	const [search, setSearch] = useState('')

	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase()
		if (!q) return DEFAULT_AGENTS
		return DEFAULT_AGENTS.filter(
			(a) =>
				AGENT_META[a.name].display.toLowerCase().includes(q) ||
				a.role.toLowerCase().includes(q) ||
				a.description.toLowerCase().includes(q) ||
				a.model.toLowerCase().includes(q),
		)
	}, [search])

	return (
		<div className="flex w-72 shrink-0 flex-col overflow-hidden border-r border-border bg-card/20">
			<header className="flex items-center justify-between border-b border-border px-4 py-3">
				<h1 className="text-sm font-semibold text-foreground">Agents</h1>
				<button
					type="button"
					aria-disabled="true"
					className="flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-[11px] text-muted-foreground opacity-70"
				>
					<PlusCircle className="size-3.5" />
					New Agent
				</button>
			</header>

			<div className="border-b border-border px-4 py-2">
				<div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-2">
					<Search3 className="size-4 text-muted-foreground" />
					<input
						type="text"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search agents..."
						className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
					/>
					<Filter3 className="size-4 text-muted-foreground" />
				</div>
			</div>

			<div className="flex-1 overflow-y-auto p-3">
				<div className="space-y-2">
					{filtered.map((agent) => {
						const isSelected = selectedAgentName === agent.name
						const meta = AGENT_META[agent.name]
						return (
							<button
								key={agent.name}
								type="button"
								onClick={() => onSelectAgent(agent.name)}
								className={`group flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
									isSelected
										? 'border-primary/50 bg-primary/5'
										: 'border-border bg-card hover:border-border/80 hover:bg-muted/30'
								}`}
							>
								<div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${isSelected ? 'bg-primary/15' : 'bg-muted'}`}>
									<AgentCardIcon agent={agent.name} />
								</div>
								<div className="min-w-0 flex-1">
									<div className="flex flex-wrap items-center gap-1.5">
										<span className="text-sm font-semibold text-foreground">{meta.display}</span>
										<span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
											{meta.role}
										</span>
									</div>
									<p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{agent.description}</p>
									<p className="mt-1 text-[10px] text-muted-foreground/80">{agent.model}</p>
								</div>
								<div className="flex shrink-0 flex-col items-end gap-2 pt-1">
									<span className="size-2 rounded-full bg-green-500" />
									<ChevronRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
								</div>
							</button>
						)
					})}
				</div>
			</div>
		</div>
	)
}
