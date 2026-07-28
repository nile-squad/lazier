/**
 * Chats view — work management workspace matching mockup layout.
 * @see designs/mockups/chat-view.md
 */

import { useCallback, useEffect } from 'react'
import { nanoid } from 'nanoid'
import { useStore } from '../../lib/crax/store'
import {
	chatStore,
	addChat,
	setActiveChat,
	setActiveAgent,
	addMessage,
	closeChat,
	setStreaming,
	clearStreaming,
} from '../../stores/chat-store'
import { sendAgentMessage, onAgentEvent } from '../../lib/rpc-client'
import { AGENT_META } from '../../lib/agent-labels'
import { ChatSidebar } from './chat-sidebar'
import { ChatTabs } from './chat-tabs'
import { ChatHeader } from './chat-header'
import { AgentSelector } from './agent-selector'
import { ChatInput } from './chat-input'
import { MessageBubble } from './message-bubble'
import { LazierLogo } from '../lazier-logo'
import type { Chat, Message, AgentName } from '@/shared/types'

export function ChatsView() {
	const [state] = useStore(chatStore)

	const handleNewChat = useCallback(() => {
		const id = nanoid()
		const chat: Chat = {
			id,
			title: 'New Chat',
			agent: state.activeAgent,
			status: 'active',
			workspaceId: 'default',
			isPinned: false,
			isArchived: false,
			messageCount: 0,
			lastMessageAt: null,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		}
		addChat({ chat })
	}, [state.activeAgent])

	const handleSend = useCallback(async (content: string) => {
		if (!state.activeChatId) return
		const chatId = state.activeChatId
		addMessage({
			chatId,
			message: {
				id: nanoid(),
				chatId,
				role: 'user',
				content,
				artifacts: [],
				tokens: 0,
				createdAt: new Date().toISOString(),
			},
		})
		setStreaming({ chatId, content: '' })
		const result = await sendAgentMessage({ chatId, agentName: state.activeAgent, message: content })
		if (result.isErr) {
			clearStreaming({ chatId })
			addMessage({
				chatId,
				message: {
					id: nanoid(),
					chatId,
					role: 'system',
					content: `Could not reach ${AGENT_META[state.activeAgent].display}. Try again in a moment.`,
					artifacts: [],
					tokens: 0,
					createdAt: new Date().toISOString(),
				},
			})
		}
	}, [state.activeChatId, state.activeAgent])

	useEffect(() => {
		return onAgentEvent((_agent, event, data) => {
			if (event !== 'message-saved') return
			const msg = data as Message | undefined
			if (!msg?.chatId) return
			addMessage({ chatId: msg.chatId, message: msg })
			clearStreaming({ chatId: msg.chatId })
		})
	}, [])

	const activeChat = state.chats.find((c) => c.id === state.activeChatId)
	const messages = state.activeChatId ? (state.messages[state.activeChatId] ?? []) : []
	const streamingContent = state.activeChatId ? state.streaming[state.activeChatId] : undefined
	const isStreaming = streamingContent !== undefined

	return (
		<div className="flex h-full min-w-0">
			<ChatSidebar
				chats={state.chats}
				activeChatId={state.activeChatId}
				onSelect={(chatId) => setActiveChat({ chatId })}
				onNewChat={handleNewChat}
			/>
			<div className="flex min-w-0 flex-1 flex-col bg-background">
				<ChatTabs
					chats={state.chats}
					activeChatId={state.activeChatId}
					onSelect={(chatId) => setActiveChat({ chatId })}
					onClose={(chatId) => closeChat({ chatId })}
				/>
				{activeChat ? (
					<>
						<ChatHeader chat={activeChat} />
						<AgentSelector
							activeAgent={state.activeAgent}
							onSelect={(agent: AgentName) => setActiveAgent({ agent })}
						/>
						<div className="flex-1 overflow-y-auto px-5 py-4">
							<div className="mx-auto w-full max-w-4xl space-y-6">
								{messages.length === 0 && !isStreaming ? (
									<div className="flex flex-col items-center justify-center pt-24 text-center">
										<LazierLogo className="mb-4 size-12 opacity-80" />
										<p className="text-sm font-medium text-foreground">
											Talk to {AGENT_META[state.activeAgent].display}
										</p>
										<p className="mt-1 max-w-sm text-xs text-muted-foreground">
											Describe what you want built. {AGENT_META.lead.display} will plan it and coordinate the team.
										</p>
									</div>
								) : (
									<>
										{messages.map((msg) => (
											<MessageBubble
												key={msg.id}
												message={msg}
												agentName={msg.role === 'agent' ? state.activeAgent : undefined}
											/>
										))}
										{isStreaming && (
											<MessageBubble
												message={{
													id: 'streaming',
													chatId: state.activeChatId!,
													role: 'agent',
													content: streamingContent ?? '',
													artifacts: [],
													tokens: 0,
													createdAt: new Date().toISOString(),
												}}
												isStreaming
												agentName={state.activeAgent}
											/>
										)}
									</>
								)}
							</div>
						</div>
						<ChatInput
							activeAgent={state.activeAgent}
							onSend={handleSend}
							disabled={isStreaming}
						/>
					</>
				) : (
					<div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
						<LazierLogo className="size-14 opacity-60" />
						<p className="text-sm">Select a chat or create a new one</p>
						<button
							type="button"
							onClick={handleNewChat}
							className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
						>
							New Chat
						</button>
					</div>
				)}
			</div>
		</div>
	)
}
