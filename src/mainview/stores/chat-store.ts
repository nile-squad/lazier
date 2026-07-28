/**
 * Chat state — chats, active chat, messages, streaming.
 * CRAX store backed. Holds all chat workspace data.
 */

import { createStore } from '../lib/crax/store'
import type { Chat, Message, AgentName } from '@/shared/types'

interface ChatState {
  chats: Chat[]
  activeChatId: string | null
  activeAgent: AgentName
  messages: Record<string, Message[]>
  streaming: Record<string, string>
}

export const chatStore = createStore<ChatState>({
  chats: [],
  activeChatId: null,
  activeAgent: 'lead',
  messages: {},
  streaming: {},
})

export function addChat({ chat }: { chat: Chat }): void {
  chatStore.update((prev) => ({
    ...prev,
    chats: [chat, ...prev.chats],
    activeChatId: chat.id,
    messages: { ...prev.messages, [chat.id]: [] },
  }))
}

export function setActiveChat({ chatId }: { chatId: string }): void {
  chatStore.update((prev) => ({ ...prev, activeChatId: chatId }))
}

export function setActiveAgent({ agent }: { agent: AgentName }): void {
  chatStore.update((prev) => ({ ...prev, activeAgent: agent }))
}

export function addMessage({ chatId, message }: { chatId: string; message: Message }): void {
  chatStore.update((prev) => ({
    ...prev,
    messages: {
      ...prev.messages,
      [chatId]: [...(prev.messages[chatId] ?? []), message],
    },
  }))
}

export function setStreaming({ chatId, content }: { chatId: string; content: string }): void {
  chatStore.update((prev) => ({
    ...prev,
    streaming: { ...prev.streaming, [chatId]: content },
  }))
}

export function clearStreaming({ chatId }: { chatId: string }): void {
  chatStore.update((prev) => {
    const next = { ...prev.streaming }
    delete next[chatId]
    return { ...prev, streaming: next }
  })
}

export function closeChat({ chatId }: { chatId: string }): void {
  chatStore.update((prev) => {
    const nextChats = prev.chats.filter((c) => c.id !== chatId)
    const nextMessages = { ...prev.messages }
    delete nextMessages[chatId]
    return {
      ...prev,
      chats: nextChats,
      messages: nextMessages,
      activeChatId: prev.activeChatId === chatId
        ? (nextChats[0]?.id ?? null)
        : prev.activeChatId,
    }
  })
}
