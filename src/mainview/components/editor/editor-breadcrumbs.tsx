/**
 * Breadcrumbs below editor tabs.
 * @see designs/mockups/editor-view.md
 */

import { ChevronRight } from 'reicon-react'
import { useStore } from '../../lib/crax/store'
import { editorStore } from '../../stores/editor-store'

function splitPath(relativePath: string): string[] {
	return relativePath.split('/').filter(Boolean)
}

export function EditorBreadcrumbs() {
	const [state] = useStore(editorStore)
	const activeFile = state.openFiles.find((f) => f.path === state.activeFilePath)
	if (!activeFile) return null

	const rootName = state.workspaceRoot.split('/').filter(Boolean).pop() ?? 'workspace'
	const segments = [rootName, ...splitPath(activeFile.path.replace(state.workspaceRoot, '').replace(/^\//, ''))]

	return (
		<div className="flex items-center gap-1 border-b border-[var(--border)] bg-[var(--editor-surface)] px-3 py-1.5 text-xs text-muted-foreground">
			{segments.map((segment, i) => (
				<span key={`${segment}-${i}`} className="flex items-center gap-1">
					{i > 0 && <ChevronRight className="size-3 opacity-50" />}
					<span className={i === segments.length - 1 ? 'text-foreground' : ''}>{segment}</span>
				</span>
			))}
		</div>
	)
}
