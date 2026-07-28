/**
 * Agent config panel — tabbed configuration for the selected agent.
 * Six tabs, each owning one concern (no duplicated info across tabs).
 * Only the Overview tab is fully populated per the mockup; others are structured stubs.
 * @see designs/mockups/agents-plugins-view.md
 */

import { useState, useCallback } from 'react'
import {
  Cpu3, ChecklistAlt, Floppy2, Server,
  GridCirclePlus, Users2, Search3, Copy3, Check, Key, ShieldCheck,
} from 'reicon-react'
import type { AgentProfile } from './agent-data'
import type { AgentName } from '@/shared/types'
import { AGENT_META } from '../../lib/agent-labels'
import { LazierLogo } from '../lazier-logo'

type ConfigTab = 'overview' | 'model' | 'instructions' | 'tools' | 'skills' | 'settings'

interface AgentConfigProps {
  agent: AgentProfile
}

const TABS: { id: ConfigTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'model', label: 'Model' },
  { id: 'instructions', label: 'Instructions' },
  { id: 'tools', label: 'Tools' },
  { id: 'skills', label: 'Skills' },
  { id: 'settings', label: 'Settings' },
]

const AGENT_ICONS: Record<AgentName, typeof Server> = {
  lead: Server,
  backend: GridCirclePlus,
  frontend: Users2,
  context: Search3,
  qa: ChecklistAlt,
}

function SummaryCard({ label, value, action }: { label: string; value: string; action: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <button type="button" className="text-[11px] font-medium text-primary hover:underline">{action}</button>
      </div>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  )
}

export function AgentConfig({ agent }: AgentConfigProps) {
  const [activeTab, setActiveTab] = useState<ConfigTab>('overview')
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)

  const Icon = AGENT_ICONS[agent.name]
  const meta = AGENT_META[agent.name]

  const handleCopyId = useCallback(() => {
    navigator.clipboard.writeText(agent.agentId).catch(() => { /* clipboard unavailable — non-fatal */ })
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [agent.agentId])

  const handleSave = useCallback(() => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [])

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-start gap-3 border-b border-border p-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          {agent.name === 'lead' ? <LazierLogo className="size-7" /> : <Icon className="size-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-semibold text-foreground">{meta.display}</h1>
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">{meta.role}</span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{agent.description}</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Floppy2 className="size-3.5" />
          {saved ? <span className="flex items-center gap-1"><Check className="size-3" /> Saved</span> : 'Save Changes'}
        </button>
      </header>

      {/* Tabs */}
      <nav className="flex gap-1 border-b border-border px-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative px-3 py-2.5 text-xs font-medium transition-colors ${
              activeTab === tab.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary" />
            )}
          </button>
        ))}
      </nav>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'overview' && <OverviewTab agent={agent} onCopyId={handleCopyId} copied={copied} />}
        {activeTab === 'model' && <ModelTab agent={agent} />}
        {activeTab === 'instructions' && <InstructionsTab agent={agent} />}
        {activeTab === 'tools' && <ToolsTab agent={agent} />}
        {activeTab === 'skills' && <SkillsTab agent={agent} />}
        {activeTab === 'settings' && <SettingsTab agent={agent} />}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// Tab panels — each a small factory function
// ═══════════════════════════════════════════════════════════════

function OverviewTab({ agent, onCopyId, copied }: { agent: AgentProfile; onCopyId: () => void; copied: boolean }) {
  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard label="Model" value={agent.model} action="Change" />
        <SummaryCard label="Tools" value={String(agent.toolsCount)} action="View" />
        <SummaryCard label="Skills" value={String(agent.skillsCount)} action="View" />
        <SummaryCard label="Memory" value={agent.memoryEnabled ? 'On' : 'Off'} action="View" />
      </div>

      {/* Role prompt */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Default Role Prompt</label>
        <textarea
          defaultValue={agent.systemPrompt}
          rows={4}
          className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Description</label>
        <input
          type="text"
          defaultValue={agent.description}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Behavior tags */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Behavior tags</label>
        <div className="flex flex-wrap gap-2">
          {agent.behaviorTags.map((tag) => (
            <span key={tag} className="rounded-full bg-muted px-3 py-1 text-xs text-foreground">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Metadata footer */}
      <div className="rounded-lg border border-border bg-card/50 p-3 text-xs text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>Created: {agent.createdAt}</span>
          <span>Updated: {agent.updatedAt}</span>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <span>By: {agent.updatedBy}</span>
          <button type="button" onClick={onCopyId} className="flex items-center gap-1 text-foreground hover:text-primary">
            {copied ? <Check className="size-3" /> : <Copy3 className="size-3" />}
            {agent.agentId.slice(0, 12)}…
          </button>
        </div>
      </div>
    </div>
  )
}

function ModelTab({ agent }: { agent: AgentProfile }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">Default model for this agent. Changes apply to new conversations.</p>
      <div className="rounded-xl border border-primary/40 bg-primary/5 p-3">
        <div className="flex items-center gap-2">
          <Cpu3 className="size-4 text-primary" />
          <span className="text-sm font-medium text-foreground">{agent.model}</span>
          <span className="ml-auto rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] text-green-500">Active</span>
        </div>
      </div>
    </div>
  )
}

function InstructionsTab({ agent }: { agent: AgentProfile }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">System prompt</label>
      <textarea
        defaultValue={agent.systemPrompt}
        rows={10}
        className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
      />
      <p className="text-[11px] text-muted-foreground">
        This prompt sets the agent&apos;s personality and behavior guidelines.
      </p>
    </div>
  )
}

function ToolsTab({ agent }: { agent: AgentProfile }) {
  const tools = ['Read files', 'Write files', 'Run shell', 'Search code', 'Git operations']
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{agent.toolsCount} tools assigned to this agent.</p>
      <div className="space-y-2">
        {tools.map((tool) => (
          <div key={tool} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
            <ChecklistAlt className="size-4 text-primary" />
            <span className="text-sm text-foreground">{tool}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function SkillsTab({ agent }: { agent: AgentProfile }) {
  const skills = ['TypeScript', 'React', 'Testing']
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{agent.skillsCount} skills installed.</p>
      {skills.length > 0 ? (
        <div className="space-y-2">
          {skills.map((skill) => (
            <div key={skill} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
              <Key className="size-4 text-primary" />
              <span className="text-sm text-foreground">{skill}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-6 text-center text-xs text-muted-foreground">No skills installed.</p>
      )}
    </div>
  )
}

function SettingsTab({ agent }: { agent: AgentProfile }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-foreground">Agent enabled</span>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${agent.isEnabled ? 'bg-green-500/15 text-green-500' : 'bg-muted text-muted-foreground'}`}>
          {agent.isEnabled ? 'Enabled' : 'Disabled'}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm text-foreground">Memory permissions</span>
          <p className="text-xs text-muted-foreground">Allow this agent to access workspace memory</p>
        </div>
        <ShieldCheck className="size-5 text-green-500" />
      </div>
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm text-foreground">Execution permissions</span>
          <p className="text-xs text-muted-foreground">Allow running shell commands autonomously</p>
        </div>
        <ShieldCheck className="size-5 text-green-500" />
      </div>
    </div>
  )
}
