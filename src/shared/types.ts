/**
 * Shared types for Lazier desktop app.
 * No imports from bun/ or mainview/ — this is the contract layer.
 * Everything else builds on these types.
 */

// ═══════════════════════════════════════════════════════════════
// Domain types
// ═══════════════════════════════════════════════════════════════

export type AgentName = 'lead' | 'backend' | 'frontend' | 'context' | 'qa'

export type ViewName = 'editor' | 'chats' | 'git' | 'plugins' | 'settings'

export type ChatStatus = 'in-progress' | 'active' | 'completed' | 'review'

export type MessageRole = 'user' | 'agent' | 'system'

export interface Agent {
  name: AgentName
  role: string
  description: string
  model: string
  isEnabled: boolean
}

export interface AgentSummary {
  name: AgentName
  role: string
  description: string
  model: string
}

export interface Message {
  id: string
  chatId: string
  role: MessageRole
  content: string
  artifacts: Artifact[]
  tokens: number
  createdAt: string
}

export interface Chat {
  id: string
  title: string
  description?: string
  agent: AgentName
  status: ChatStatus
  workspaceId: string
  isPinned: boolean
  isArchived: boolean
  messageCount: number
  lastMessageAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Artifact {
  id: string
  type: 'plan' | 'files-changed' | 'commands' | 'output' | 'reasoning' | 'logs' | 'review'
  title: string
  content: string
  isExpanded: boolean
}

export interface Workspace {
  id: string
  name: string
  path: string
  lastOpened: string
  createdAt: string
}

export interface GitStatus {
  branch: string
  ahead: number
  behind: number
  staged: GitFileChange[]
  unstaged: GitFileChange[]
}

export interface GitFileChange {
  path: string
  status: 'modified' | 'added' | 'deleted' | 'renamed'
}

export interface DirEntry {
  name: string
  path: string
  isDir: boolean
  size?: number
}

// ═══════════════════════════════════════════════════════════════
// RPC schema — main process (bun) ↔ browser view
// ═══════════════════════════════════════════════════════════════

export type RPCSchema<T extends { requests: Record<string, unknown>; messages: Record<string, unknown> }> = {
  requests: {
    [K in keyof T['requests']]: T['requests'][K] extends { params: infer P; response: infer R }
      ? { params: P; response: R }
      : never
  }
  messages: {
    [K in keyof T['messages']]: T['messages'][K]
  }
}

export type LazierRPC = {
  bun: RPCSchema<{
    requests: {
      readFile: { params: { path: string }; response: string }
      writeFile: { params: { path: string; content: string }; response: boolean }
      listDir: { params: { path: string }; response: DirEntry[] }
      searchFiles: { params: { query: string; cwd: string }; response: string[] }
      spawnShell: { params: { cmd: string; cwd: string }; response: { sessionId: string } }
      killShell: { params: { sessionId: string }; response: boolean }
      writeShell: { params: { sessionId: string; data: string }; response: boolean }
      resizeShell: { params: { sessionId: string; cols: number; rows: number }; response: boolean }
      gitStatus: { params: { cwd: string }; response: GitStatus }
      gitDiff: { params: { cwd: string; ref?: string }; response: string }
      gitCommit: { params: { cwd: string; message: string }; response: boolean }
      gitStage: { params: { cwd: string; path: string }; response: boolean }
      gitUnstage: { params: { cwd: string; path: string }; response: boolean }
      gitHistory: { params: { cwd: string; limit?: number }; response: { id: string; message: string; author: string; time: string }[] }
      trashFile: { params: { path: string }; response: boolean }
      getConfig: { params: {}; response: Record<string, unknown> }
      setConfig: { params: { partial: Record<string, unknown> }; response: boolean }
      getAgents: { params: {}; response: AgentSummary[] }
      sendAgentMessage: { params: { chatId: string; agentName: AgentName; message: string }; response: { taskId: string; status: string } }
      getChatHistory: { params: { chatId: string }; response: { id: string; role: string; content: string; createdAt: string }[] }
      approveAction: { params: { approvalId: string }; response: boolean }
      rejectAction: { params: { approvalId: string; reason: string }; response: boolean }
      listBackups: { params: {}; response: { path: string; originalPath: string; createdAt: number; size: number }[] }
      evictOldBackups: { params: {}; response: number }
      clearAllBackups: { params: {}; response: number }
      archiveChat: { params: { chatId: string }; response: boolean }
      deleteChat: { params: { chatId: string }; response: boolean }
    }
    messages: {
      shellOutput: { sessionId: string; data: string }
      fileChanged: { path: string }
      agentEvent: { agentName: string; event: string; data: unknown }
    }
  }>
  webview: RPCSchema<{
    requests: {}
    messages: {
      viewChanged: { view: ViewName }
      agentEvent: { agent: string; event: string; data: unknown }
    }
  }>
}
