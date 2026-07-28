/**
 * Message bubble — user/agent messages with avatar, timestamp, inline artifacts.
 * @see designs/mockups/chat-view.md
 */

import { useState, type HTMLAttributes } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Streamdown } from 'streamdown'
import { Check, Copy } from 'reicon-react'
import { cn } from '@/lib/utils'
import { LazierLogo } from '../lazier-logo'
import { AGENT_META } from '../../lib/agent-labels'
import { ArtifactList } from './artifact-list'
import type { AgentName, Message } from '@/shared/types'

type MessageBubbleProps = {
	message: Message
	isStreaming?: boolean
	agentName?: AgentName
}

function formatTime(iso: string): string {
	return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

function CodeBlock({ language, children }: { language: string; children: string }) {
	const [copied, setCopied] = useState(false)

	async function handleCopy() {
		await navigator.clipboard.writeText(children)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	return (
		<div className="group/code relative rounded-lg border border-border bg-background/80">
			<div className="flex items-center justify-between border-b border-border px-3 py-1.5">
				<span className="text-xs text-muted-foreground">{language}</span>
				<button
					type="button"
					onClick={handleCopy}
					className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
				</button>
			</div>
			<pre className="overflow-x-auto p-3 text-sm">
				<code>{children}</code>
			</pre>
		</div>
	)
}

function InlineCode({ children }: { children: React.ReactNode }) {
	return <code className="rounded bg-muted px-1 py-0.5 text-xs">{children}</code>
}

function MarkdownCode({ className, children }: HTMLAttributes<HTMLElement> & { children?: React.ReactNode }) {
	const lang = className?.replace('language-', '') ?? ''
	if (!className) return <InlineCode>{children as string}</InlineCode>
	return <CodeBlock language={lang}>{children as string}</CodeBlock>
}

function UserAvatar() {
	return (
		<div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
			U
		</div>
	)
}

function AgentAvatar() {
	return (
		<div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
			<LazierLogo className="size-5" />
		</div>
	)
}

export function MessageBubble({ message, isStreaming, agentName }: MessageBubbleProps) {
	const isUser = message.role === 'user'
	const isSystem = message.role === 'system'
	const label = agentName ? AGENT_META[agentName].display : 'Agent'

	if (isSystem) {
		return (
			<p className="text-center text-xs text-muted-foreground">{message.content}</p>
		)
	}

	return (
		<div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
			{isUser ? <UserAvatar /> : <AgentAvatar />}
			<div className={cn('min-w-0 flex-1', isUser ? 'flex flex-col items-end' : '')}>
				<div className={cn('mb-1 flex items-center gap-2', isUser && 'flex-row-reverse')}>
					<span className="text-xs font-medium text-foreground">{isUser ? 'You' : label}</span>
					<span className="text-[11px] text-muted-foreground">{formatTime(message.createdAt)}</span>
				</div>
				<div
					className={cn(
						'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
						isUser
							? 'bg-primary text-primary-foreground'
							: 'border border-border bg-card text-foreground',
					)}
				>
					{isStreaming ? (
						<Streamdown
							isAnimating
							mode="streaming"
							remarkPlugins={[remarkGfm]}
							components={{ code: MarkdownCode }}
						>
							{message.content}
						</Streamdown>
					) : (
						<div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-ul:my-1">
							<ReactMarkdown remarkPlugins={[remarkGfm]} components={{ code: MarkdownCode }}>
								{message.content}
							</ReactMarkdown>
						</div>
					)}
				</div>
				{!isUser && message.artifacts.length > 0 && (
					<div className="mt-2 max-w-[95%]">
						<ArtifactList artifacts={message.artifacts} />
					</div>
				)}
			</div>
		</div>
	)
}
