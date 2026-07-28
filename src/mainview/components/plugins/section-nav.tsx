/**
 * Plugins view section nav — Agents, Plugins, Skills + marketplace card.
 * @see designs/mockups/agents-plugins-view.md
 */

import { CloudDownload, Cpu3, Puzzle, Users2 } from 'reicon-react'

export type PluginsSection = 'agents' | 'plugins' | 'skills'

type SectionNavProps = {
	activeSection: PluginsSection
	onSectionChange: (section: PluginsSection) => void
}

const SECTION_ITEMS: { id: PluginsSection; label: string; icon: typeof Users2 }[] = [
	{ id: 'agents', label: 'Agents', icon: Users2 },
	{ id: 'plugins', label: 'Plugins', icon: Puzzle },
	{ id: 'skills', label: 'Skills', icon: Cpu3 },
]

export function PluginsSectionNav({ activeSection, onSectionChange }: SectionNavProps) {
	return (
		<nav className="flex w-44 shrink-0 flex-col gap-1 border-r border-border bg-sidebar p-3">
			{SECTION_ITEMS.map(({ id, label, icon: Icon }) => {
				const isActive = activeSection === id
				return (
					<button
						key={id}
						type="button"
						onClick={() => onSectionChange(id)}
						className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
							isActive
								? 'bg-primary/15 font-medium text-foreground'
								: 'text-muted-foreground hover:bg-muted hover:text-foreground'
						}`}
					>
						<Icon className="size-4" />
						{label}
					</button>
				)
			})}

			<div className="mt-auto rounded-xl border border-border bg-card p-3">
				<p className="text-xs leading-relaxed text-muted-foreground">
					Discover more plugins and skills
				</p>
				<button
					type="button"
					aria-disabled="true"
					className="mt-2 flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground opacity-70"
				>
					<CloudDownload className="size-3.5" />
					Browse Marketplace
				</button>
			</div>
		</nav>
	)
}
