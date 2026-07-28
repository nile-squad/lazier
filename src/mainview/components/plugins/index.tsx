/**
 * Plugins & Agents view — three-column Agent Factory layout.
 * @see designs/mockups/agents-plugins-view.md
 */

import { useState, useMemo } from 'react'
import { PluginsSectionNav, type PluginsSection } from './section-nav'
import { AgentList } from './agent-list'
import { AgentConfig } from './agent-config'
import { PluginList } from './plugin-list'
import { SkillList } from './skill-list'
import { DEFAULT_AGENTS } from './agent-data'
import type { AgentName } from '@/shared/types'

export function PluginsView() {
	const [activeSection, setActiveSection] = useState<PluginsSection>('agents')
	const [selectedAgentName, setSelectedAgentName] = useState<AgentName | null>(DEFAULT_AGENTS[0].name)

	const selectedAgent = useMemo(
		() => DEFAULT_AGENTS.find((a) => a.name === selectedAgentName) ?? null,
		[selectedAgentName],
	)

	return (
		<div className="flex h-full min-w-0">
			<PluginsSectionNav activeSection={activeSection} onSectionChange={setActiveSection} />
			{activeSection === 'agents' ? (
				<>
					<AgentList
						selectedAgentName={selectedAgentName}
						onSelectAgent={setSelectedAgentName}
					/>
					<div className="flex min-w-0 flex-1 flex-col overflow-hidden border-l border-border bg-background">
						{selectedAgent ? (
							<AgentConfig agent={selectedAgent} />
						) : (
							<div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
								Select an agent to configure
							</div>
						)}
					</div>
				</>
			) : activeSection === 'plugins' ? (
				<div className="flex-1">
					<PluginList />
				</div>
			) : (
				<div className="flex-1">
					<SkillList />
				</div>
			)}
		</div>
	)
}
