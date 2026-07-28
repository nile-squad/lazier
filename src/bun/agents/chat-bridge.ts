/**
 * Chat bridge — connects user messages to the delta engine and streams
 * agent events back to the webview via callbacks. Uses per-chat DBs
 * for messages and per-agent DBs for memories.
 */

import type { DeltaEngine } from 'delta-agents'
import { logInfo, logError } from '../logger'
import { createAndDeployAgents, AGENT_BUDGETS, type DeployedAgent } from './agents'
import type { AgentName } from '@/shared/types'
import { writeMessage, listMessages } from '../db/chat-manager'
import { getMemories, addMemory } from '../db/agent-manager'

export interface ChatEvent {
  type: 'action-start' | 'action-end' | 'approval-requested' | 'task-completed' | 'task-blocked' | 'task-failed' | 'message-saved'
  agentName: AgentName
  taskId?: string
  chatId?: string
  data: Record<string, unknown>
}

export interface ChatBridge {
  sendMessage: (input: { chatId: string; agentName: AgentName; message: string }) => Promise<{ taskId: string; status: string }>
  getHistory: (chatId: string) => Promise<{ id: string; role: string; content: string; createdAt: string }[]>
  approve: (approvalId: string) => Promise<void>
  reject: (approvalId: string, reason: string) => Promise<void>
  onEvent: (handler: (event: ChatEvent) => void) => () => void
  getAgents: () => DeployedAgent[]
}

export function createChatBridge(delta: DeltaEngine): ChatBridge {
  const agents = createAndDeployAgents(delta)
  const agentMap = new Map(agents.map(a => [a.name, a]))
  const eventHandlers = new Set<(event: ChatEvent) => void>()
  const taskChatMap = new Map<string, string>()

  function emitEvent(event: ChatEvent): void {
    for (const handler of eventHandlers) {
      handler(event)
    }
  }

  function subscribeToAgentEvents(agentName: AgentName): void {
    delta.events.on('action-start', (data) => {
      if (data.agentName !== agentName) return
      emitEvent({ type: 'action-start', agentName, taskId: data.taskId, data: { action: data.action, executionId: data.executionId } })
    })

    delta.events.on('action-end', (data) => {
      if (data.agentName !== agentName) return
      emitEvent({ type: 'action-end', agentName, taskId: data.taskId, data: { action: data.action, status: data.status, durationMs: data.durationMs } })
    })

    delta.events.on('approval-requested', (data) => {
      if (data.agentName !== agentName) return
      emitEvent({ type: 'approval-requested', agentName, taskId: data.taskId, data: { action: data.action, approvalId: data.approvalId, reason: data.reason } })
    })

    delta.events.on('task-completed', (data) => {
      if (data.agentName !== agentName) return
      const chatId = taskChatMap.get(data.taskId)
      emitEvent({ type: 'task-completed', agentName, taskId: data.taskId, chatId, data: { goal: data.goal } })
      if (chatId) {
        emitEvent({ type: 'message-saved', agentName, taskId: data.taskId, chatId, data: { content: data.goal, status: 'completed' } })
        taskChatMap.delete(data.taskId)
      }
    })

    delta.events.on('task-blocked', (data) => {
      if (data.agentName !== agentName) return
      const chatId = taskChatMap.get(data.taskId)
      emitEvent({ type: 'task-blocked', agentName, taskId: data.taskId, chatId, data: { reason: data.reason } })
    })

    delta.events.on('task-failed', (data) => {
      if (data.agentName !== agentName) return
      const chatId = taskChatMap.get(data.taskId)
      emitEvent({ type: 'task-failed', agentName, taskId: data.taskId, chatId, data: { reason: data.reason } })
      if (chatId) {
        emitEvent({ type: 'message-saved', agentName, taskId: data.taskId, chatId, data: { content: `Failed: ${data.reason}`, status: 'failed' } })
        taskChatMap.delete(data.taskId)
      }
    })
  }

  for (const a of agents) {
    subscribeToAgentEvents(a.name)
  }

  logInfo({ atFunction: 'createChatBridge', data: { agentCount: agents.length }, message: 'Chat bridge initialized with agents' })

  return {
    async sendMessage({ chatId, agentName, message }) {
      const agent = agentMap.get(agentName)
      if (!agent) {
        logError({ atFunction: 'chatBridge.sendMessage', data: { agentName }, message: 'Unknown agent' })
        throw new Error(`Unknown agent: ${agentName}`)
      }

      // Save user message (debounced)
      writeMessage({ chatId, role: 'user', content: message })

      // Inject agent memories as context
      const memories = getMemories({ agentName, limit: 5 })
      const memoryContext = memories.length > 0
        ? `\n\n--- Your Memories ---\n${memories.map(m => `[${m.type}] ${m.content}`).join('\n')}\n--- End Memories ---\n`
        : ''

      logInfo({ atFunction: 'chatBridge.sendMessage', data: { chatId, agentName }, message: 'Sending message to agent' })

      const result = await delta.send({
        goal: message + memoryContext,
        agentName,
        budget: AGENT_BUDGETS[agentName],
      })

      if (result.isOk) {
        // Track task → chat mapping for event routing
        taskChatMap.set(result.value.taskId, chatId)

        // Learn from task completion
        if (result.value.status === 'completed') {
          addMemory({
            agentName,
            type: 'task_outcome',
            content: `Completed: ${message.slice(0, 100)}`,
            context: chatId,
          })
        }

        return { taskId: result.value.taskId, status: result.value.status }
      }

      logError({ atFunction: 'chatBridge.sendMessage', data: { chatId, agentName, error: result.error }, message: 'Failed to send message' })
      throw new Error(result.error)
    },

    async getHistory(chatId: string) {
      const messages = listMessages(chatId)
      return messages.map(m => ({ id: m.id, role: m.role, content: m.content, createdAt: m.createdAt }))
    },

    async approve(approvalId: string) {
      const result = await delta.approve(approvalId)
      if (result.isOk) {
        logInfo({ atFunction: 'chatBridge.approve', data: { approvalId }, message: 'Approval granted' })
        const approval = result.value
        await delta.resume(approval.taskId)
      } else {
        logError({ atFunction: 'chatBridge.approve', data: { approvalId, error: result.error }, message: 'Failed to approve' })
        throw new Error(result.error)
      }
    },

    async reject(approvalId: string, reason: string) {
      const result = await delta.reject(approvalId, reason)
      if (result.isOk) {
        logInfo({ atFunction: 'chatBridge.reject', data: { approvalId, reason }, message: 'Approval rejected' })
      } else {
        logError({ atFunction: 'chatBridge.reject', data: { approvalId, reason, error: result.error }, message: 'Failed to reject' })
        throw new Error(result.error)
      }
    },

    onEvent(handler) {
      eventHandlers.add(handler)
      return () => eventHandlers.delete(handler)
    },

    getAgents() {
      return agents
    },
  }
}
