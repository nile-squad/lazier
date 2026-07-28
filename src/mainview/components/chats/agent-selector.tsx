/**
 * Agent selector — "Talk to" row with role icons. Role names only.
 * @see designs/mockups/chat-view.md
 */

import { TerminalSquare, Window, BookOpen, ChecklistAlt, ChevronRight } from 'reicon-react'
import { cn } from '@/lib/utils'
import { LazierLogo } from '../lazier-logo'
import { AGENT_META } from '../../lib/agent-labels'
import type { AgentName } from '@/shared/types'

type AgentSelectorProps = {
	activeAgent: AgentName
	onSelect: (agent: AgentName) => void
}

const AGENTS: AgentName[] = ['lead', 'backend', 'frontend', 'context', 'qa']

function AgentIcon({ agent, className }: { agent: AgentName; className?: string }) {
	if (agent === 'lead') return <LazierLogo className={cn('size-4', className)} />
	if (agent === 'backend') return <TerminalSquare className={cn('size-4', className)} />
	if (agent === 'frontend') return <Window className={cn('size-4', className)} />
	if (agent === 'context') return <BookOpen className={cn('size-4', className)} />
	return <ChecklistAlt className={cn('size-4', className)} />
}

export function AgentSelector({ activeAgent, onSelect }: AgentSelectorProps) {
	return (
		<div className="flex items-center gap-2 border-b border-border px-5 py-2.5">
			<span className="text-xs font-medium text-muted-foreground">Talk to</span>
			<div className="flex flex-wrap items-center gap-1.5">
				{AGENTS.map((agent) => {
					const isActive = activeAgent === agent
					const meta = AGENT_META[agent]
					return (
						<button
							key={agent}
							type="button"
							onClick={() => onSelect(agent)}
							className={cn(
								'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors',
								isActive
									? 'bg-primary text-primary-foreground'
									: 'text-muted-foreground hover:bg-muted hover:text-foreground',
							)}
						>
							<AgentIcon agent={agent} />
							<span>{meta.display}</span>
							<ChevronRight className="size-3 opacity-60" />
						</button>
					)
				})}
			</div>
		</div>
	)
}
