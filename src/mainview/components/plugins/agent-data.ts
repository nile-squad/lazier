/**
 * Default agent team data + extended profile types for the config view.
 * Base Agent shape comes from @/shared/types. This adds config-only fields
 * (system prompt, behavior tags, metadata) that live in agent profiles.
 */

import type { Agent } from '@/shared/types'

export interface AgentProfile extends Agent {
  systemPrompt: string
  toolsCount: number
  skillsCount: number
  memoryEnabled: boolean
  behaviorTags: string[]
  createdAt: string
  updatedAt: string
  updatedBy: string
  agentId: string
}

export const DEFAULT_AGENTS: AgentProfile[] = [
  {
    name: 'lead',
    role: 'Team Lead',
    description: 'Strategic planning, task decomposition, and overall coordination.',
    model: 'Fable 5',
    isEnabled: true,
    systemPrompt:
      'You are the Team Lead. You break down complex goals into clear, actionable tasks. You think step-by-step, anticipate risks, and ensure alignment across the team. You communicate clearly and concisely.',
    toolsCount: 5,
    skillsCount: 4,
    memoryEnabled: true,
    behaviorTags: ['Analytical', 'Proactive', 'Structured', 'Collaborative'],
    createdAt: 'May 12, 2026',
    updatedAt: 'May 25, 2026',
    updatedBy: 'Ronald',
    agentId: 'ag_01J2X8Y7Q3P6K1ZV8M4D9E',
  },
  {
    name: 'backend',
    role: 'Backend Engineer',
    description: 'API, infrastructure, database, security.',
    model: 'Opus 5',
    isEnabled: true,
    systemPrompt:
      'You are the Backend Engineer. You design and implement APIs, database schemas, and server infrastructure. You prioritize security, performance, and reliability.',
    toolsCount: 6,
    skillsCount: 3,
    memoryEnabled: true,
    behaviorTags: ['Precise', 'Security-minded', 'Scalable'],
    createdAt: 'May 12, 2026',
    updatedAt: 'May 24, 2026',
    updatedBy: 'Ronald',
    agentId: 'ag_01J3M9W2R4N7L5XT6K8P1C',
  },
  {
    name: 'frontend',
    role: 'Frontend Engineer',
    description: 'React, UI, accessibility, state.',
    model: 'Kimi K3',
    isEnabled: true,
    systemPrompt:
      'You are the Frontend Engineer. You build React interfaces with attention to accessibility, responsive design, and clean state management.',
    toolsCount: 5,
    skillsCount: 5,
    memoryEnabled: true,
    behaviorTags: ['Detail-oriented', 'Creative', 'User-focused'],
    createdAt: 'May 12, 2026',
    updatedAt: 'May 23, 2026',
    updatedBy: 'Ronald',
    agentId: 'ag_01J4K6T8S2M9N3YV1Q7R4D',
  },
  {
    name: 'context',
    role: 'Context Agent',
    description: 'Code search, docs, repo understanding.',
    model: 'Step Fun 3.7',
    isEnabled: true,
    systemPrompt:
      'You are the Context Agent. You search codebases, retrieve documentation, and build repository understanding to support the team.',
    toolsCount: 4,
    skillsCount: 2,
    memoryEnabled: true,
    behaviorTags: ['Thorough', 'Fast', 'Knowledgeable'],
    createdAt: 'May 12, 2026',
    updatedAt: 'May 22, 2026',
    updatedBy: 'Ronald',
    agentId: 'ag_01J5H2V6W8P4M7ZT9L3N6E',
  },
  {
    name: 'qa',
    role: 'QA Engineer',
    description: 'Testing, verification, regression.',
    model: 'Kimi Code 2.6',
    isEnabled: true,
    systemPrompt:
      'You are the QA Engineer. You write tests, verify implementations, and catch regressions before they reach the user.',
    toolsCount: 5,
    skillsCount: 3,
    memoryEnabled: true,
    behaviorTags: ['Meticulous', 'Skeptical', 'Systematic'],
    createdAt: 'May 12, 2026',
    updatedAt: 'May 21, 2026',
    updatedBy: 'Ronald',
    agentId: 'ag_01J6F9X1Y5Q8K2WV4M8P2A',
  },
]
