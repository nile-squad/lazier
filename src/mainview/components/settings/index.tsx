/**
 * Settings view — app config. Single scrollable column, grouped sections.
 * App-level only; per-agent config lives in Plugins & Agents.
 * Persistence via Bun config RPC (~/.lazier/settings.json).
 * @see src/bun/config.ts for the canonical Config schema.
 */

import { useState, useCallback, useEffect } from 'react'
import { safeTry } from 'slang-ts'
import {
	FolderOpen, Moon3, Sun2, KeySquare, TerminalSquare, Globe2, LockKeyhole, Database,
	Eye, EyeOff, Check,
} from 'reicon-react'
import { DEFAULT_AGENTS } from '../plugins/agent-data'
import { AGENT_META } from '../../lib/agent-labels'
import { getConfig, setConfig } from '@/mainview/lib/rpc-client'

interface PersistedSettings {
	workspacePath: string
	autoSave: boolean
	theme: 'dark' | 'light'
	accentHue: number
	openrouterKey: string
	permissions: Record<string, Record<string, boolean>>
	approvalRules: Record<string, boolean>
}

const CAPABILITIES = ['filesystem', 'terminal', 'git', 'network', 'database', 'browser', 'secrets'] as const
const PERMISSION_LABELS: Record<string, string> = {
	filesystem: 'Filesystem', terminal: 'Terminal', git: 'Git', network: 'Network',
	database: 'Database', browser: 'Browser', secrets: 'Secrets',
}
const APPROVAL_ITEMS: Record<string, { label: string; icon: typeof TerminalSquare }> = {
	terminal: { label: 'Terminal commands', icon: TerminalSquare },
	gitPush: { label: 'Git push', icon: Globe2 },
	fileDelete: { label: 'Deleting files', icon: LockKeyhole },
	secrets: { label: 'Secrets access', icon: KeySquare },
	deployments: { label: 'Deployments', icon: Database },
}
const ACCENT_SWATCHES = [
	{ label: 'Violet', hue: 270 }, { label: 'Blue', hue: 220 }, { label: 'Cyan', hue: 190 },
	{ label: 'Green', hue: 150 }, { label: 'Rose', hue: 340 }, { label: 'Amber', hue: 40 },
]
const SHORTCUTS = [
	{ keys: '⌘ N', action: 'New chat' }, { keys: '⌘ ⇧ P', action: 'Command palette' },
	{ keys: '⌘ B', action: 'Toggle sidebar' }, { keys: '⌘ /', action: 'Toggle comment' },
	{ keys: '⌘ ↵', action: 'Send message' }, { keys: 'Esc', action: 'Close panel' },
]

function buildDefaultPermissions(): Record<string, Record<string, boolean>> {
	const perms: Record<string, Record<string, boolean>> = {}
	for (const agent of DEFAULT_AGENTS) {
		perms[agent.name] = {}
		for (const cap of CAPABILITIES) perms[agent.name][cap] = true
	}
	return perms
}

const DEFAULT_SETTINGS: PersistedSettings = {
	workspacePath: '', autoSave: true, theme: 'dark', accentHue: 270, openrouterKey: '',
	permissions: buildDefaultPermissions(),
	approvalRules: { terminal: true, gitPush: true, fileDelete: true, secrets: true, deployments: true },
}

function mergeSettings(raw: Record<string, unknown>): PersistedSettings {
	const merged = { ...DEFAULT_SETTINGS }
	if (typeof raw.workspacePath === 'string') merged.workspacePath = raw.workspacePath
	if (typeof raw.autoSave === 'boolean') merged.autoSave = raw.autoSave
	if (raw.theme === 'dark' || raw.theme === 'light') merged.theme = raw.theme
	if (typeof raw.accentHue === 'number') merged.accentHue = raw.accentHue
	if (typeof raw.openrouterKey === 'string') merged.openrouterKey = raw.openrouterKey
	if (raw.permissions && typeof raw.permissions === 'object') {
		for (const agent of DEFAULT_AGENTS) {
			const agentPerms = (raw.permissions as Record<string, unknown>)[agent.name]
			if (agentPerms && typeof agentPerms === 'object') {
				merged.permissions[agent.name] = {}
				for (const cap of CAPABILITIES) {
					const val = (agentPerms as Record<string, unknown>)[cap]
					if (typeof val === 'boolean') merged.permissions[agent.name][cap] = val
				}
			}
		}
	}
	if (raw.approvalRules && typeof raw.approvalRules === 'object') {
		const rules = raw.approvalRules as Record<string, unknown>
		for (const key of Object.keys(DEFAULT_SETTINGS.approvalRules)) {
			if (typeof rules[key] === 'boolean') merged.approvalRules[key] = rules[key]
		}
	}
	return merged
}

function Toggle({ enabled, onToggle, label }: { enabled: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={enabled} aria-label={label} onClick={onToggle}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${enabled ? 'bg-primary' : 'bg-muted'}`}>
      <span className={`inline-block size-4 rounded-full bg-background shadow transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
    </button>
  )
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <header className="mb-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

import { applyTheme } from '../../lib/apply-theme'

export function SettingsView() {
	const [settings, setSettings] = useState<PersistedSettings>(DEFAULT_SETTINGS)
	const [loading, setLoading] = useState(true)
	const [apiKeyVisible, setApiKeyVisible] = useState(false)

	useEffect(() => {
		safeTry(async () => {
			const result = await getConfig()
			if (result.isOk) setSettings(mergeSettings(result.value))
			setLoading(false)
		})
	}, [])

	useEffect(() => {
		applyTheme({ theme: settings.theme, accentHue: settings.accentHue })
	}, [settings.theme, settings.accentHue])
	useEffect(() => {
		if (loading) return
		setConfig({ partial: settings as unknown as Record<string, unknown> })
	}, [settings, loading])

	const togglePermission = useCallback((agent: string, cap: string) => {
		setSettings((p) => ({ ...p, permissions: { ...p.permissions, [agent]: { ...p.permissions[agent], [cap]: !p.permissions[agent]?.[cap] } } }))
	}, [])
	const toggleApproval = useCallback((key: string) => {
		setSettings((p) => ({ ...p, approvalRules: { ...p.approvalRules, [key]: !p.approvalRules[key] } }))
	}, [])

	if (loading) {
		return (
			<div className="flex h-full items-center justify-center">
				<p className="text-sm text-muted-foreground">Loading…</p>
			</div>
		)
	}

	return (
		<div className="h-full overflow-y-auto p-6">
			<div className="mx-auto max-w-3xl space-y-5">
				<header className="flex items-center justify-between">
					<div>
						<h1 className="text-lg font-semibold text-foreground">Settings</h1>
						<p className="text-xs text-muted-foreground">App-level configuration</p>
					</div>
				</header>

        <Section title="General" description="Workspace and editor behavior">
          <div className="space-y-2">
            <label htmlFor="workspace-path" className="text-sm text-foreground">Workspace path</label>
            <div className="flex items-center gap-2">
              <FolderOpen className="size-4 shrink-0 text-muted-foreground" />
              <input id="workspace-path" type="text" value={settings.workspacePath}
                onChange={(e) => setSettings((p) => ({ ...p, workspacePath: e.target.value }))}
                placeholder="/path/to/workspace"
                className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-foreground">Auto-save</span>
            <Toggle enabled={settings.autoSave} onToggle={() => setSettings((p) => ({ ...p, autoSave: !p.autoSave }))} label="Auto-save" />
          </div>
        </Section>

        <Section title="Appearance" description="Theme and accent color">
          <div className="flex items-center justify-between">
            <span className="text-sm text-foreground">Theme</span>
            <button type="button" onClick={() => setSettings((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
              className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1.5 text-sm">
              {settings.theme === 'dark' ? <Moon3 className="size-4" /> : <Sun2 className="size-4" />}
              {settings.theme === 'dark' ? 'Dark' : 'Light'}
            </button>
          </div>
          <div className="space-y-2">
            <span className="text-sm text-foreground">Accent color</span>
            <div className="flex items-center gap-2">
              {ACCENT_SWATCHES.map((s) => (
                <button key={s.hue} type="button" aria-label={s.label}
                  onClick={() => setSettings((p) => ({ ...p, accentHue: s.hue }))}
                  className={`relative size-8 rounded-full border-2 transition-transform hover:scale-110 ${settings.accentHue === s.hue ? 'border-foreground scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: `oklch(0.55 0.25 ${s.hue})` }}>
                  {settings.accentHue === s.hue && <Check className="mx-auto size-4 text-white" />}
                </button>
              ))}
            </div>
          </div>
        </Section>

        <Section title="Shortcuts" description="Keyboard shortcuts for common actions">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SHORTCUTS.map((s) => (
              <div key={s.keys} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                <span className="text-xs text-muted-foreground">{s.action}</span>
                <kbd className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">{s.keys}</kbd>
              </div>
            ))}
          </div>
        </Section>

        <Section title="AI" description="Provider credentials (stored locally)">
          <div className="space-y-2">
            <label htmlFor="api-key" className="text-sm text-foreground">OpenRouter API key</label>
            <div className="flex items-center gap-2">
              <KeySquare className="size-4 shrink-0 text-muted-foreground" />
              <input id="api-key" type={apiKeyVisible ? 'text' : 'password'} value={settings.openrouterKey}
                onChange={(e) => setSettings((p) => ({ ...p, openrouterKey: e.target.value }))}
                placeholder="sk-or-..."
                className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
              <button type="button" aria-label={apiKeyVisible ? 'Hide' : 'Show'}
                onClick={() => setApiKeyVisible((v) => !v)}
                className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground">
                {apiKeyVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
        </Section>

        <Section title="Agent permissions" description="Control what each agent can access">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-2 pr-4 text-left font-medium text-muted-foreground">Agent</th>
                  {Object.values(PERMISSION_LABELS).map((l) => (
                    <th key={l} className="pb-2 text-center font-medium text-muted-foreground">{l}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DEFAULT_AGENTS.map((agent) => (
                  <tr key={agent.name} className="border-b border-border/50 last:border-0">
                    <td className="py-2 pr-4 font-medium text-foreground">{AGENT_META[agent.name].display}</td>
                    {Object.keys(PERMISSION_LABELS).map((cap) => (
                      <td key={cap} className="py-2 text-center">
                        <div className="flex justify-center">
                          <Toggle enabled={settings.permissions[agent.name]?.[cap] ?? false}
                            onToggle={() => togglePermission(agent.name, cap)} label={`${agent.role} ${PERMISSION_LABELS[cap]}`} />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Approval rules" description="Require your approval before agents take these actions">
          <div className="space-y-3">
            {Object.entries(APPROVAL_ITEMS).map(([key, { label, icon: Icon }]) => (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">{label}</span>
                </div>
                <Toggle enabled={settings.approvalRules[key] ?? false} onToggle={() => toggleApproval(key)} label={`Require approval: ${label}`} />
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  )
}
