/**
 * Editor view — fixed grid layout matching mockup (no resizable panels).
 * Explorer 260px | editor + terminal stack.
 * @see designs/mockups/editor-view.md
 */

import { Explorer } from './explorer'
import { EditorTabs } from './editor-tabs'
import { EditorBreadcrumbs } from './editor-breadcrumbs'
import { CodeEditor } from './code-editor'
import { TerminalPanel } from './terminal-panel'

export function EditorView() {
	return (
		<div className="editor-layout">
			<Explorer />
			<div className="editor-stack">
				<div className="editor-code-pane">
					<EditorTabs />
					<EditorBreadcrumbs />
					<div className="editor-code-body">
						<CodeEditor />
					</div>
				</div>
				<TerminalPanel />
			</div>
		</div>
	)
}
