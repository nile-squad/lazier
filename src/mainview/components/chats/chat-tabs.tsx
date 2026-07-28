/**
 * Chat tabs — open chats as tabs, same mental model as editor files.
 */

import { X } from 'reicon-react'
import { cn } from '@/lib/utils'
import type { Chat } from '@/shared/types'

type ChatTabsProps = {
	chats: Chat[]
	activeChatId: string | null
	onSelect: (chatId: string) => void
	onClose: (chatId: string) => void
}

export function ChatTabs({ chats, activeChatId, onSelect, onClose }: ChatTabsProps) {
	if (chats.length === 0) return null

	return (
		<div className="flex items-center gap-0 overflow-x-auto border-b border-border bg-muted/20">
			{chats.map((chat) => (
				<button
					key={chat.id}
					type="button"
					onClick={() => onSelect(chat.id)}
					className={cn(
						'group flex shrink-0 items-center gap-1.5 border-r border-border px-3 py-2 text-sm transition-colors',
						activeChatId === chat.id
							? 'bg-background text-foreground'
							: 'text-muted-foreground hover:bg-background/60 hover:text-foreground',
					)}
				>
					<span className="max-w-[140px] truncate">{chat.title}</span>
					<span
						role="button"
						tabIndex={0}
						onClick={(e) => {
							e.stopPropagation()
							onClose(chat.id)
						}}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.stopPropagation()
								onClose(chat.id)
							}
						}}
						className="rounded p-0.5 opacity-0 transition-opacity hover:bg-muted group-hover:opacity-100"
					>
						<X className="size-3" />
					</span>
				</button>
			))}
		</div>
	)
}
