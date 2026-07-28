/**
 * File explorer — collapsible tree, search, context menu.
 * Lazy-loads directory children on expand. Matches editor mockup.
 * @see designs/mockups/editor-view.md
 */

import { useEffect, useCallback, useState } from 'react'
import {
	Files, Folder, FolderOpen, Search, Filter3, Plus, FilePlus, Edit, Trash,
	ChevronRight, ChevronDown, Refresh2, ChevronExpandY,
} from 'reicon-react'
import { cn } from '@/lib/utils'
import { Kbd } from '@/components/ui/kbd'
import { useStore } from '../../lib/crax/store'
import {
	editorStore,
	openFile,
	toggleDir,
	expandDir,
	setDirChildren,
	setSearchQuery,
	setSearchResults,
	detectLanguage,
} from '../../stores/editor-store'
import { listDir, searchFiles, readFile } from '../../lib/rpc-client'
import {
	ContextMenu, ContextMenuTrigger, ContextMenuContent,
	ContextMenuItem, ContextMenuSeparator,
} from '@/components/ui/context-menu'
import type { DirEntry } from '@/shared/types'

const HIDDEN_ENTRIES = new Set(['node_modules', '.git'])

function shouldShowEntry(name: string): boolean {
	return !HIDDEN_ENTRIES.has(name)
}

function FileIcon({ name }: { name: string }) {
	const ext = name.split('.').pop()?.toLowerCase()
	if (ext === 'json') return <Files className="size-4 shrink-0 text-amber-400/90" />
	if (ext === 'ts' || ext === 'tsx') return <Files className="size-4 shrink-0 text-sky-400/90" />
	if (ext === 'css') return <Files className="size-4 shrink-0 text-violet-400/90" />
	if (ext === 'mjs' || ext === 'js') return <Files className="size-4 shrink-0 text-amber-300/80" />
	return <Files className="size-4 shrink-0 text-muted-foreground" />
}

async function loadDirectory(path: string): Promise<{ entries: DirEntry[]; error: string | null }> {
	const result = await listDir({ path })
	if (result.isErr) return { entries: [], error: result.error }
	return { entries: result.value.filter((e) => shouldShowEntry(e.name)), error: null }
}

function TreeNode({ entry, depth }: { entry: DirEntry; depth: number }) {
	const [state] = useStore(editorStore)
	const isExpanded = state.expandedDirs.has(entry.path)
	const isActive = state.activeFilePath === entry.path
	const isParentOfActive = entry.isDir && state.activeFilePath?.startsWith(`${entry.path}/`)
	const children = state.dirCache[entry.path] ?? []

	const handleClick = useCallback(async () => {
		if (entry.isDir) {
			if (!isExpanded) {
				if (!state.dirCache[entry.path]) {
					const { entries } = await loadDirectory(entry.path)
					setDirChildren({ path: entry.path, entries })
				}
				expandDir({ path: entry.path })
			} else {
				toggleDir({ path: entry.path })
			}
			return
		}
		const result = await readFile({ path: entry.path })
		if (result.isOk) {
			openFile({
				path: entry.path,
				name: entry.name,
				content: result.value,
				language: detectLanguage({ filename: entry.name }),
			})
		}
	}, [entry, isExpanded, state.dirCache])

	const rowHighlight = isActive || isParentOfActive

	return (
		<div>
			<ContextMenu>
				<ContextMenuTrigger>
					<button
						type="button"
						onClick={handleClick}
						className={cn(
							'flex w-full items-center gap-1 py-[3px] pr-2 text-[13px] transition-colors',
							rowHighlight
								? 'bg-primary/20 text-foreground'
								: 'text-sidebar-foreground hover:bg-white/[0.04]',
						)}
						style={{ paddingLeft: `${depth * 14 + 8}px` }}
					>
						{entry.isDir ? (
							<>
								{isExpanded
									? <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
									: <ChevronRight className="size-3 shrink-0 text-muted-foreground" />}
								{isExpanded
									? <FolderOpen className="size-4 shrink-0 text-amber-400/85" />
									: <Folder className="size-4 shrink-0 text-amber-400/75" />}
							</>
						) : (
							<>
								<span className="size-3 shrink-0" />
								<FileIcon name={entry.name} />
							</>
						)}
						<span className="truncate">{entry.name}</span>
					</button>
				</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuItem onSelect={() => {}}>
						<FilePlus className="size-4" /> New File
					</ContextMenuItem>
					<ContextMenuItem onSelect={() => {}}>
						<Plus className="size-4" /> New Folder
					</ContextMenuItem>
					<ContextMenuSeparator />
					<ContextMenuItem onSelect={() => {}}>
						<Edit className="size-4" /> Rename
					</ContextMenuItem>
					<ContextMenuItem variant="destructive" onSelect={() => {}}>
						<Trash className="size-4" /> Delete
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
			{entry.isDir && isExpanded && children.length > 0 && (
				<TreeEntries entries={children} depth={depth + 1} />
			)}
		</div>
	)
}

function TreeEntries({ entries, depth }: { entries: DirEntry[]; depth: number }) {
	const sorted = [...entries].sort((a, b) => {
		if (a.isDir === b.isDir) return a.name.localeCompare(b.name)
		return a.isDir ? -1 : 1
	})
	return (
		<>
			{sorted.map((entry) => (
				<TreeNode key={entry.path} entry={entry} depth={depth} />
			))}
		</>
	)
}

function ExplorerSearch() {
	const [state] = useStore(editorStore)

	const handleSearch = useCallback(async (query: string) => {
		setSearchQuery({ query })
		if (query.length < 2) {
			setSearchResults({ results: [] })
			return
		}
		const result = await searchFiles({ query, cwd: state.workspaceRoot })
		if (result.isOk) setSearchResults({ results: result.value })
	}, [state.workspaceRoot])

	return (
		<div className="flex items-center gap-2 border-b border-[var(--border)] px-3 py-2">
			<Search className="size-3.5 shrink-0 text-muted-foreground" />
			<input
				type="text"
				value={state.searchQuery}
				onChange={(e) => handleSearch(e.target.value)}
				placeholder="Search files..."
				className="min-w-0 flex-1 bg-transparent text-[13px] text-sidebar-foreground outline-none placeholder:text-muted-foreground"
			/>
			<Kbd className="hidden text-[10px] text-muted-foreground/70 sm:inline">⌘F</Kbd>
			<Filter3 className="size-3.5 shrink-0 text-muted-foreground/70" />
		</div>
	)
}

function ExplorerToolbar({ onRefresh }: { onRefresh: () => void }) {
	return (
		<div className="flex shrink-0 items-center gap-0.5 border-t border-[var(--border)] px-2 py-1.5">
			{[
				{ icon: FilePlus, title: 'New File' },
				{ icon: Plus, title: 'New Folder' },
				{ icon: Refresh2, title: 'Refresh', action: onRefresh },
				{ icon: ChevronExpandY, title: 'Collapse All' },
			].map(({ icon: Icon, title, action }) => (
				<button
					key={title}
					type="button"
					title={title}
					onClick={action}
					className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
				>
					<Icon className="size-3.5" />
				</button>
			))}
		</div>
	)
}

export function Explorer() {
	const [state] = useStore(editorStore)
	const [treeStatus, setTreeStatus] = useState<'loading' | 'ready' | 'error'>('loading')
	const rootEntries = state.dirCache[state.workspaceRoot] ?? []
	const projectName = (state.workspaceRoot.split('/').pop() ?? 'workspace').toUpperCase()

	const refreshTree = useCallback(async () => {
		setTreeStatus('loading')
		const { entries, error } = await loadDirectory(state.workspaceRoot)
		if (error) {
			setTreeStatus('error')
			return
		}
		setDirChildren({ path: state.workspaceRoot, entries })
		expandDir({ path: state.workspaceRoot })
		setTreeStatus('ready')
	}, [state.workspaceRoot])

	useEffect(() => {
		let cancelled = false
		async function initTree() {
			setTreeStatus('loading')
			const { entries, error } = await loadDirectory(state.workspaceRoot)
			if (cancelled) return
			if (error) {
				setTreeStatus('error')
				return
			}
			setDirChildren({ path: state.workspaceRoot, entries })
			expandDir({ path: state.workspaceRoot })
			setTreeStatus('ready')
		}
		initTree()
		return () => { cancelled = true }
	}, [state.workspaceRoot])

	return (
		<div className="flex h-full w-full flex-col bg-[var(--shell-explorer)] text-sidebar-foreground">
			<div className="flex shrink-0 flex-col border-b border-[var(--border)] px-3 py-2">
				<span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground/80">
					EXPLORER
				</span>
				<span className="truncate text-[11px] font-semibold tracking-widest text-foreground/90">
					{projectName}
				</span>
			</div>
			<ExplorerSearch />
			<div className="flex-1 overflow-y-auto overflow-x-hidden py-1">
				{!state.workspaceRoot ? (
					<div className="px-3 py-4">
						<p className="text-xs text-muted-foreground">No workspace set.</p>
						<p className="mt-1 text-[11px] text-muted-foreground">Open Settings and set your workspace path.</p>
					</div>
				) : state.searchQuery.length >= 2 ? (
					<div className="px-1">
						{state.searchResults.map((path) => (
							<button
								key={path}
								type="button"
								className="flex w-full items-center gap-1.5 rounded-md px-2 py-[3px] text-[13px] hover:bg-primary/15"
								onClick={async () => {
									const result = await readFile({ path })
									if (result.isOk) {
										openFile({
											path,
											name: path.split('/').pop() ?? path,
											content: result.value,
											language: detectLanguage({ filename: path }),
										})
									}
								}}
							>
								<FileIcon name={path} />
								<span className="truncate">{path.replace(`${state.workspaceRoot}/`, '')}</span>
							</button>
						))}
						{state.searchResults.length === 0 && (
							<p className="px-2 py-2 text-xs text-muted-foreground">No results</p>
						)}
					</div>
				) : treeStatus === 'loading' ? (
					<p className="px-3 py-4 text-xs text-muted-foreground">Loading files…</p>
				) : treeStatus === 'error' ? (
					<div className="px-3 py-4">
						<p className="text-xs text-destructive">Could not load files</p>
						<p className="mt-1 text-[11px] text-muted-foreground">Check the workspace path in Settings, then refresh.</p>
					</div>
				) : rootEntries.length > 0 ? (
					<TreeEntries entries={rootEntries} depth={0} />
				) : (
					<p className="px-3 py-4 text-xs text-muted-foreground">This folder is empty</p>
				)}
			</div>
			<ExplorerToolbar onRefresh={refreshTree} />
		</div>
	)
}
