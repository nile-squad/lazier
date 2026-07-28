/**
 * Agent definitions — the 5 specialized agents of the Lazier team.
 * Each agent is a delta-agents Agent with scoped actions, a role prompt,
 * and a dedicated model. Risk scoring lives at the action level.
 */

import type { Agent, DeltaEngine } from 'delta-agents'
import { createFsActions, type FsActions } from './tools/fs-tools'
import { createShellActions, type ShellActions } from './tools/shell-tools'
import { createGitActions, type GitActions } from './tools/git-tools'
import type { AgentName } from '@/shared/types'

/** Cast actions to delta-agents' expected Action<Record<string, unknown>> type. */
function asAgentActions(actions: unknown[]): Agent['actions'] {
  return actions as unknown as Agent['actions']
}

export interface AgentBudget {
  tokens: number
  durationMs: number
}

export interface DeployedAgent {
  name: AgentName
  agent: Agent
  budget: AgentBudget
}

/**
 * Default per-agent budgets. Lead gets the highest token budget
 * for planning; Context gets the lowest since it's read-only.
 */
export const AGENT_BUDGETS: Record<AgentName, AgentBudget> = {
  lead: { tokens: 50_000, durationMs: 300_000 },
  backend: { tokens: 40_000, durationMs: 300_000 },
  frontend: { tokens: 40_000, durationMs: 300_000 },
  context: { tokens: 15_000, durationMs: 120_000 },
  qa: { tokens: 30_000, durationMs: 180_000 },
}

export const AGENT_ROLES: Record<AgentName, { role: string; rolePrompt: string }> = {
  lead: {
    role: 'Engineering Lead',
    rolePrompt: 'You are the Engineering Lead. Plan, coordinate, and review work across the team. Decompose tasks, delegate to specialists, and ensure quality. You can read files, search code, and review diffs. You do not write code directly — you orchestrate.',
  },
  backend: {
    role: 'Backend Engineer',
    rolePrompt: 'You are a Backend Engineer. Build APIs, infrastructure, database schemas, and server logic. Write clean, secure, and well-tested code. You can read/write files, run shell commands (with approval), and commit git changes (with approval).',
  },
  frontend: {
    role: 'Frontend Engineer',
    rolePrompt: 'You are a Frontend Engineer. Build React components, manage state, ensure accessibility, and polish UI/UX. Follow the project design system. You can read/write files, run shell commands (with approval), and commit git changes (with approval).',
  },
  context: {
    role: 'Context Agent',
    rolePrompt: 'You are the Context Agent. Search code, retrieve documentation, and answer questions about the codebase. You are read-only — you search files, read content, and look up docs. You never write, run commands, or commit.',
  },
  qa: {
    role: 'QA Engineer',
    rolePrompt: 'You are a QA Engineer. Write tests, verify functionality, find edge cases, and catch regressions. You can read files, run test commands (with approval), and search code. You do not commit directly.',
  },
}

/**
 * Create and deploy all 5 agents on the delta engine.
 * Each agent gets scoped actions based on their role.
 */
export function createAndDeployAgents(delta: DeltaEngine): DeployedAgent[] {
  const fs = createFsActions(delta)
  const shell = createShellActions(delta)
  const git = createGitActions(delta)

  const lead = createLeadAgent(delta, fs)
  const backend = createBackendAgent(delta, fs, shell, git)
  const frontend = createFrontendAgent(delta, fs, shell, git)
  const context = createContextAgent(delta, fs)
  const qa = createQaAgent(delta, fs, shell)

  const agents: DeployedAgent[] = [
    { name: 'lead', agent: lead, budget: AGENT_BUDGETS.lead },
    { name: 'backend', agent: backend, budget: AGENT_BUDGETS.backend },
    { name: 'frontend', agent: frontend, budget: AGENT_BUDGETS.frontend },
    { name: 'context', agent: context, budget: AGENT_BUDGETS.context },
    { name: 'qa', agent: qa, budget: AGENT_BUDGETS.qa },
  ]

  for (const a of agents) {
    delta.deploy(a.agent)
  }

  return agents
}

function createLeadAgent(delta: DeltaEngine, fs: FsActions): Agent {
  return delta.agent({
    name: 'lead',
    description: 'Plans, coordinates, and reviews engineering work across the team',
    role: AGENT_ROLES.lead.role,
    rolePrompt: AGENT_ROLES.lead.rolePrompt,
    model: 'lead',
    actions: asAgentActions([fs.readFile, fs.listFiles]),
  })
}

function createBackendAgent(delta: DeltaEngine, fs: FsActions, shell: ShellActions, git: GitActions): Agent {
  return delta.agent({
    name: 'backend',
    description: 'Builds APIs, infrastructure, and server logic',
    role: AGENT_ROLES.backend.role,
    rolePrompt: AGENT_ROLES.backend.rolePrompt,
    model: 'backend',
    actions: asAgentActions([fs.readFile, fs.writeFile, fs.listFiles, shell.runCommand, git.gitStatus, git.gitDiff, git.gitCommit]),
  })
}

function createFrontendAgent(delta: DeltaEngine, fs: FsActions, shell: ShellActions, git: GitActions): Agent {
  return delta.agent({
    name: 'frontend',
    description: 'Builds React components, UI, and state management',
    role: AGENT_ROLES.frontend.role,
    rolePrompt: AGENT_ROLES.frontend.rolePrompt,
    model: 'frontend',
    actions: asAgentActions([fs.readFile, fs.writeFile, fs.listFiles, shell.runCommand, git.gitStatus, git.gitDiff, git.gitCommit]),
  })
}

function createContextAgent(delta: DeltaEngine, fs: FsActions): Agent {
  return delta.agent({
    name: 'context',
    description: 'Searches code, retrieves docs, and answers codebase questions',
    role: AGENT_ROLES.context.role,
    rolePrompt: AGENT_ROLES.context.rolePrompt,
    model: 'context',
    actions: asAgentActions([fs.readFile, fs.listFiles]),
  })
}

function createQaAgent(delta: DeltaEngine, fs: FsActions, shell: ShellActions): Agent {
  return delta.agent({
    name: 'qa',
    description: 'Writes tests, verifies functionality, and catches regressions',
    role: AGENT_ROLES.qa.role,
    rolePrompt: AGENT_ROLES.qa.rolePrompt,
    model: 'qa',
    actions: asAgentActions([fs.readFile, fs.writeFile, fs.listFiles, shell.runCommand]),
  })
}
