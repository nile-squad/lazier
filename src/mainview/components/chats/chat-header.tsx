/**
 * Task header — title, description, status badge for active chat.
 * @see designs/mockups/chat-view.md
 */

import { Pin, Star } from 'reicon-react'
import { cn } from '@/lib/utils'
import type { Chat, ChatStatus } from '@/shared/types'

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

type ChatHeaderProps = {
	chat: Chat
}

export function ChatHeader({ chat }: ChatHeaderProps) {
	return (
		<div className="flex items-start justify-between gap-4 border-b border-border px-5 py-3">
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					{chat.isPinned ? (
						<Pin className="size-3.5 shrink-0 text-primary" />
					) : (
						<Star className="size-3.5 shrink-0 text-muted-foreground/60" />
					)}
					<h1 className="truncate text-base font-semibold text-foreground">{chat.title}</h1>
				</div>
				{chat.description && (
					<p className="mt-1 text-sm text-muted-foreground">{chat.description}</p>
				)}
			</div>
			<span className={cn('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium', STATUS_STYLES[chat.status])}>
				{STATUS_LABELS[chat.status]}
			</span>
		</div>
	)
}
