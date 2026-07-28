/**
 * Chat sidebar — search, filters, chronological list with status + timestamps.
 * @see designs/mockups/chat-view.md
 */

import { useState, useMemo } from 'react'
import { Search, Plus, Pin } from 'reicon-react'
import { cn } from '@/lib/utils'
import type { Chat, ChatStatus } from '@/shared/types'

type ChatSidebarProps = {
	chats: Chat[]
	activeChatId: string | null
	onSelect: (chatId: string) => void
	onNewChat: () => void
}

type Filter = 'all' | 'active' | 'completed'

const FILTERS: { value: Filter; label: string }[] = [
	{ value: 'all', label: 'All' },
	{ value: 'active', label: 'Active' },
	{ value: 'completed', label: 'Completed' },
]

const STATUS_STYLES: Record<ChatStatus, string> = {
	'in-progress': 'bg-primary/15 text-primary',
	active: 'bg-blue-500/15 text-blue-400',
	completed: 'bg-green-500/15 text-green-400',
	review: 'bg-amber-500/15 text-amber-400',
}

const STATUS_LABELS: Record<ChatStatus, string> = {
	'in-progress': 'In Progress',
	active: 'Active',
	completed: 'Completed',
	review: 'Review',
}

function formatChatTime(iso: string | null): string {
	if (!iso) return ''
	return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function ChatSidebar({ chats, activeChatId, onSelect, onNewChat }: ChatSidebarProps) {
	const [filter, setFilter] = useState<Filter>('all')
	const [search, setSearch] = useState('')

	const filtered = useMemo(() => {
		return chats
			.filter((chat) => {
				if (chat.isArchived) return false
				if (filter === 'active') return chat.status === 'active' || chat.status === 'in-progress'
				if (filter === 'completed') return chat.status === 'completed'
				return true
			})
			.filter((chat) => {
				if (!search) return true
				return chat.title.toLowerCase().includes(search.toLowerCase())
			})
			.sort((a, b) => {
				if (a.isPinned && !b.isPinned) return -1
				if (!a.isPinned && b.isPinned) return 1
				return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
			})
	}, [chats, filter, search])

	return (
		<aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-sidebar">
			<div className="flex items-center justify-between px-3 pt-3 pb-2">
				<h2 className="text-sm font-semibold text-sidebar-foreground">Chats</h2>
				<button
					type="button"
					onClick={onNewChat}
					className="flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground hover:bg-primary/90"
				>
					<Plus className="size-3.5" />
					New Chat
				</button>
			</div>

			<div className="px-3 pb-2">
				<div className="relative">
					<Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
					<input
						type="text"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search chats... ⌘K"
						className="h-8 w-full rounded-lg border border-input bg-background/50 pr-2 pl-8 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
					/>
				</div>
			</div>

			<div className="flex gap-1 px-3 pb-2">
				{FILTERS.map((f) => (
					<button
						key={f.value}
						type="button"
						onClick={() => setFilter(f.value)}
						className={cn(
							'rounded-md px-2 py-1 text-[11px] font-medium transition-colors',
							filter === f.value
								? 'bg-primary text-primary-foreground'
								: 'text-muted-foreground hover:bg-muted hover:text-foreground',
						)}
					>
						{f.label}
					</button>
				))}
			</div>

			<div className="flex-1 overflow-y-auto px-2 pb-2">
				{filtered.length === 0 ? (
					<p className="p-4 text-center text-xs text-muted-foreground">No chats yet</p>
				) : (
					<ul className="space-y-0.5">
						{filtered.map((chat) => (
							<li key={chat.id}>
								<button
									type="button"
									onClick={() => onSelect(chat.id)}
									className={cn(
										'flex w-full flex-col gap-1.5 rounded-lg px-2.5 py-2 text-left transition-colors',
										activeChatId === chat.id
											? 'bg-sidebar-accent text-sidebar-accent-foreground'
											: 'hover:bg-sidebar-accent/60',
									)}
								>
									<div className="flex items-center justify-between gap-2">
										<div className="flex min-w-0 items-center gap-1.5">
											{chat.isPinned && <Pin className="size-3 shrink-0 text-primary" />}
											<span className="truncate text-sm font-medium">{chat.title}</span>
										</div>
										<span className="shrink-0 text-[10px] text-muted-foreground">
											{formatChatTime(chat.lastMessageAt ?? chat.updatedAt)}
										</span>
									</div>
									<span className={cn('w-fit rounded-full px-1.5 py-0.5 text-[10px] font-medium', STATUS_STYLES[chat.status])}>
										{STATUS_LABELS[chat.status]}
									</span>
								</button>
							</li>
						))}
					</ul>
				)}
			</div>
		</aside>
	)
}
