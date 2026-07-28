/**
 * Chat input — Lazier icon, attach, @, /, send.
 * @see designs/mockups/chat-view.md
 */

import { useRef, useState, useCallback, type KeyboardEvent } from 'react'
import { Paperclip, AtSign, Slash, Send } from 'reicon-react'
import { cn } from '@/lib/utils'
import { LazierLogo } from '../lazier-logo'
import { AGENT_META } from '../../lib/agent-labels'
import type { AgentName } from '@/shared/types'

type ChatInputProps = {
	activeAgent: AgentName
	onSend: (content: string) => void
	disabled?: boolean
}

function InputIconButton({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<button
			type="button"
			className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
			title={title}
		>
			{children}
		</button>
	)
}

export function ChatInput({ activeAgent, onSend, disabled }: ChatInputProps) {
	const [value, setValue] = useState('')
	const textareaRef = useRef<HTMLTextAreaElement>(null)
	const agentLabel = AGENT_META[activeAgent].display

	const handleSend = useCallback(() => {
		const trimmed = value.trim()
		if (!trimmed || disabled) return
		onSend(trimmed)
		setValue('')
		if (textareaRef.current) textareaRef.current.style.height = 'auto'
	}, [value, onSend, disabled])

	const handleKeyDown = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
		if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
			e.preventDefault()
			handleSend()
		}
	}, [handleSend])

	const handleInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
		setValue(e.target.value)
		const el = e.target
		el.style.height = 'auto'
		el.style.height = `${Math.min(el.scrollHeight, 200)}px`
	}, [])

	return (
		<div className="border-t border-border bg-background px-5 py-4">
			<div className="flex flex-col gap-2 rounded-xl border border-border bg-card/50 p-3 shadow-sm">
				<textarea
					ref={textareaRef}
					value={value}
					onChange={handleInput}
					onKeyDown={handleKeyDown}
					disabled={disabled}
					placeholder={`Talk to ${agentLabel}...`}
					rows={1}
					className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
				/>
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-0.5">
						<InputIconButton title="Model selection">
							<LazierLogo className="size-4" />
						</InputIconButton>
						<InputIconButton title="Attach file">
							<Paperclip className="size-4" />
						</InputIconButton>
						<InputIconButton title="Mention">
							<AtSign className="size-4" />
						</InputIconButton>
						<InputIconButton title="Slash commands">
							<Slash className="size-4" />
						</InputIconButton>
					</div>
					<button
						type="button"
						onClick={handleSend}
						disabled={!value.trim() || disabled}
						className={cn(
							'flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
							value.trim() && !disabled
								? 'bg-primary text-primary-foreground hover:bg-primary/90'
								: 'cursor-not-allowed bg-muted text-muted-foreground',
						)}
					>
						<Send className="size-3.5" />
						Send
					</button>
				</div>
			</div>
		</div>
	)
}
