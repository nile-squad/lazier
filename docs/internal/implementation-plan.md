# Lazier Implementation Plan

> Build roadmap from scaffold to MVP.
> Last updated: 2026-07-28

**This document does not define product scope.** Product features come from the sources below. If a feature is not listed there, agents must not build it — propose it to the owner first.

## Status

| Phase | Status |
|-------|--------|
| Phase 0 — Foundation | ✅ Done |
| Phase 1 — App Shell & Navigation | ✅ Done |
| Phase 2 — Editor View (incl. terminal) | ✅ Done |
| Phase 3 — Chat View (incl. agent wiring) | ✅ Done |
| Phase 4 — Agent Engine | ✅ Done |
| Phase 5 — Database (multi-DB) | ✅ Done |
| Phase 6 — Git View | ✅ Done |
| Phase 7 — Plugins & Agents View | ⚠️ UI done, stubs remain |
| Phase 8 — Settings | ✅ Done |
| Phase 9 — Shell, Search, Notifications | ⚠️ Shell + notifications done, global search pending |
| Phase 10 — Context7 Docs Lookup | ✅ Done (agent tool, not user-facing) |
| Phase 11 — Packaging | ❌ Pending |

### Remaining for MVP

1. **Global search** — UI overlay for searching files, chats, commits, agents, commands, plugins
2. **Packaging** — Linux .deb + AppImage builds, auto-update wiring
3. **Tests** — No test suite exists yet (contract tests, component tests)

---

# Source of Truth

Read these before writing code or extending this plan.

| Priority | Document | Defines |
|----------|----------|---------|
| 1 | [prd.md](./prd.md) | Vision, MVP scope, agents, views, execution model |
| 2 | [design-decisions.md](./design-decisions.md) | UX philosophy, what we removed, interaction rules |
| 3 | [designs/mockups/](../../designs/mockups/) | Pre-computed visual descriptions — **read these, not PNGs** |
| 3b | [designs/*.png](../../designs/) | Reference images for humans only |
| 4 | [design-system.md](../../design-system.md) | Tokens, typography, OKLCH swap zone, anti-slop rules |
| 5 | [AGENTS.md](../../AGENTS.md) | Coding conventions, boundaries |
| 6 | This file | Engineering stack, build phases, file layout |

### Design mockups (agents: read `.md`, not PNGs)

| View | Description | PNG (humans only) |
|------|-------------|-------------------|
| Global shell | [global-shell.md](../../designs/mockups/global-shell.md) | All app views |
| Editor | [editor-view.md](../../designs/mockups/editor-view.md) | `lazier-main-view.png` |
| Chats | [chat-view.md](../../designs/mockups/chat-view.md) | `lazier-chat-view.png` |
| Git | [git-view.md](../../designs/mockups/git-view.md) | `lazier-git-view.png` |
| Plugins & Agents | [agents-plugins-view.md](../../designs/mockups/agents-plugins-view.md) | `lazier-agents-plugins-view.png` |
| Settings | [settings-view.md](../../designs/mockups/settings-view.md) | No mockup yet |
| Landing page | [landing-page.md](../../designs/mockups/landing-page.md) | `lazier-landing-page.png` |
| Logo | [logo.md](../../designs/mockups/logo.md) | `lazier-logo.svg` |

---

# Product Scope (from PRD + designs)

**Do not extend this section.** Trace every UI surface and behavior back to `prd.md`, `design-decisions.md`, or a design mockup.

## Global shell (all views)

From designs — present on every view:

- **Top bar:** Lazier logo, project selector (`lazier-app`), branch indicator (`main`), Preview button, layout controls, user avatar
- **Left activity nav:** Exactly 5 destinations — Editor, Chats, Git, Plugins & Agents, Settings. Dark sidebar, violet active state. No extra icons, no dashboard feel.
- **Bottom status bar:**
  - Left: Git branch
  - Center: Plan usage (%), Session duration
  - Right: File size, Language, Date, Time
  - Also: Context window usage (PRD + design-decisions)

## Editor view

From PRD + `lazier-main-view.png`:

- **Layout:** Explorer (left) → Editor tabs (center) → Terminal (bottom)
- **Explorer:** Folders, files, search, context menu
- **Editor:** Tabbed files, syntax highlighting, unsaved indicator
- **Terminal tabs:** Terminal, Insights, Output — **not** Problems / Debug Console / VS Code clones
- **Insights:** AI-generated observations (design-decisions)

## Chats view

From PRD + `lazier-chat-view.png` + design-decisions:

- **Layout:** Same shell as Editor — Chats sidebar replaces Explorer
- **Sidebar:** Search, filters, pinned, chronological chat list. **No** Today/Yesterday/Older groupings.
- **Chat list items:** Status labels from mockup — In Progress, Active, Completed, Review (not invented filters like "Archived")
- **Tabs:** Chats open in tabs, same mental model as editor files. Support rename, duplicate, archive, delete, pin.
- **Lead-first:** User primarily talks to Lead; Lead coordinates the team (design-decisions)
- **Agent selector:** Small row above conversation — "Talk to" → Lead, Backend, Frontend, Context, QA. Role names only in chat; chevron opens agent settings / model override.
- **Model visibility:** Users think in agents, not models. Only Lead subtly exposes its model. Other agents show role titles (Backend Engineer, etc.). Model changes via Lazier icon or menu — not shouted in UI (design-decisions).
- **Conversation:** Occupies almost the entire page. No permanent right sidebar, no large workflow cards.
- **Artifacts:** Inline, expandable — Plan, Files Changed, Commands Executed, Outputs, Reasoning Summary, Logs, Reviews. Never permanent sidebars.
- **Input:** Placeholder "Talk to Lead...". Icons: Lazier (model selection), Attach, @ (mention), / (slash commands). Send button.

## Git view

From PRD + `lazier-git-view.png`:

- **Sidebar:** Branches, Changes (staged/unstaged), History
- **Main:** Unified diff / Split diff toggle
- **Bottom:** Commit message input, Commit button
- Git client + diff viewer — not GitHub Desktop clone

## Plugins & Agents view

From PRD + `lazier-agents-plugins-view.png`:

- **Left section nav:** Agents, Plugins, Skills
- **Middle:** Agent list (Lead, Backend, Frontend, Context, QA), search, + New Agent
- **Right:** Tabbed config — Overview, Model, Instructions, Tools, Skills, Settings
- **Overview:** Summary cards (Model, Tools count, Skills count, Memory). No duplicated info across tabs.
- **Agent cards:** Icon, name, role tag, description, model (config view only), status dot
- **Plugins / Skills:** Installable capabilities. Marketplace card in sidebar (MVP: stub UI, architecture ready per PRD)
- **Capabilities (PRD):** Change default model, edit system prompt, assign tools, memory permissions, execution permissions, enable/disable. Custom agents → V1.1.

## Settings

From PRD:

- General (workspace path, auto-save)
- Appearance (dark/light, accent — dark first)
- Shortcuts (everything accessible, no mouse dependency)
- AI (API key storage)
- Agent permissions: Filesystem, Terminal, Git, Network, Database, Browser, Secrets — each configurable
- Approval rules: Terminal, Git push, deleting files, secrets, deployments — configurable

## Default team (PRD — agents, not models)

| Agent | Default model (implementation detail) | Role in UI |
|-------|---------------------------------------|------------|
| Lead | Fable 5 | Team Lead — planning, coordination, architecture |
| Backend | Opus 5 | Backend Engineer |
| Frontend | Kimi K3 | Frontend Engineer |
| Context | StepFun 3.7 | Context Agent — search, docs, repo understanding |
| QA | Kimi Code 2.6 | QA Engineer |

Models are implementation details. OpenRouter (or equivalent) maps these at the engine layer — never expose provider slugs in user-facing UI.

## Execution model (PRD — not a UI mode toggle)

```
Developer → Lead → Plan → Task graph → Backend/Frontend/Context → QA → Lead review → Developer approval
```

- Lead plans first, agents execute on approval, Lead reviews before developer sign-off
- Approvals are configurable per action type (terminal, git push, file delete, secrets, deployments)
- **There is no Plan/Build mode toggle in the product spec.** Do not invent one.

## Memory (PRD)

- Workspace memory (shared)
- Project memory (persistent)
- Agent memory (scoped)
- User memory (reusable)

## Notifications (PRD)

Small, non-intrusive. Examples: Backend finished, QA found failures, Lead needs approval.

## Global search (PRD)

Files, Chats, Commits, Agents, Commands, Plugins — everything searchable.

## MVP boundary (PRD)

In scope: Editor, Chat, Multi-agent orchestration, Git, Terminal, Plugins (stub), Agent management, Linux downloads.

Out of scope for MVP (do not build):

| Feature | Version |
|---------|---------|
| Custom agents | V1.1 |
| Marketplace (full) | V1.1 |
| Workspace templates | V1.1 |
| Cloud sync, team collaboration | V2 |
| Background agents, remote execution | V2 |
| Git worktrees for agent isolation | **Not in spec — do not build** |
| Plan/Build mode UI toggle | **Not in spec — do not build** |

---

# Phase 0 — Foundation (Done)

- Electrobun scaffold with Bun + React 19 + Tailwind v4 + Vite
- shadcn component library (full set)
- Landing page in `packages/web` with CRAX, OG generation
- Git repo pushed to `nile-squad/lazier`
- Design system tokens in `design-system.md`
- delta-agents v1.0.0 — AI agent engine with governance
- slang-ts — safeTry/Result pattern

---

# Phase 1 — App Shell & Navigation (Done)

- CRAX modules copied to `src/mainview/lib/crax/`
- Design tokens in `src/mainview/index.css` — Outfit font, OKLCH violet accent (270), dark-first
- App shell: top bar + left activity nav (5 items) + status bar
- View state via CRAX store
- Config module at `src/bun/config.ts` — `~/.lazier/settings.json`
- RPC bridge: `src/bun/rpc/index.ts` — file, shell, git handlers

---

# Phase 2 — Editor View (Done)

- File explorer component (tree, search, context menu)
- Code editor: CodeMirror 6 with tabs
- Terminal panel: xterm.js + Bun.spawn PTY with streaming I/O
- RPC bridge covers all editor operations

---

# Phase 3 — Chat View (Done)

- Chat store: chats, activeChatId, activeAgent, messages, streaming
- Chat sidebar: search, pinned, chronological list with status labels
- Chat tabs, agent selector, chat input
- Message rendering with streamdown + react-markdown
- Inline expandable artifacts
- Approval cards for blocked agent actions
- Per-chat DBs via chat-manager (debounced writes, LRU cache)
- Agent RPC wiring: sendAgentMessage → delta-agents → events → UI
- Toast notifications for task completion, failures, approval requests

---

# Phase 4 — Agent Engine (Done)

- delta-agents engine with OpenRouter
- 5 agents: Lead, Backend, Frontend, Context, QA
- Scoped actions per agent with risk scoring
- Chat bridge: delta.send() → stream via RPC → view
- Per-agent memory DBs via agent-manager (context injection on send)

---

# Engineering Stack (Locked)

Implementation choices. Not product features — do not surface in UI.

| Concern | Choice |
|---------|--------|
| Desktop | Electrobun (Bun + Zig + native WebView) |
| UI | React 19 |
| Styling | Tailwind v4 + OKLCH (violet accent, Outfit font per design-system) |
| Components | shadcn |
| State | CRAX Store (copied from web) |
| ORM | Drizzle + bun:sqlite (native Bun SQLite, no external native modules) |
| AI agents | delta-agents (models via OpenRouter internally) |
| Errors | slang-ts `safeTry` |
| Validation | zod at all boundaries |
| Shell | `bun $` / Bun.spawn |
| File search | fff |
| Editor | CodeMirror 6 |
| Terminal | xterm.js (MVP) |
| Streaming MD | streamdown |
| Static MD | react-markdown + remark-gfm |
| Docs lookup | context7 SDK |
| Icons | reicon-react |
| Logging | pino (opt-in telemetry) |
| Git ops | Bun.spawn |
| Updates | Electrobun Updater |
| API keys | Encrypted local file |
| App settings | JSON file at `~/.lazier/settings.json` (theme, last view, window state) |
| Structured data | bun:sqlite via drizzle (registry DB + per-chat DBs + per-agent memory DBs) |
| File deletes | Move to trash, never `rm` (AGENTS.md) |

---

# Build Phases

Each phase implements product scope above. Phases do not add product features.

## Phase 5 — Database (Done)

Multi-database architecture with per-chat and per-agent isolation.

**Registry DB** (`~/.lazier/app.db`):
- `chats` — metadata only (title, agent, status, messageCount, lastMessageAt, pinned, archived)
- `workspaces` — workspace paths and state
- `agent_states` — checkpoints per agent per chat

**Per-chat DBs** (`~/.lazier/chats/{chat_id}.db`):
- `messages` — message content, artifacts, tokens
- Debounced writes (200ms) during streaming
- LRU cache (max 5 open), archived chats moved to `archived/` subfolder

**Per-agent memory DBs** (`~/.lazier/agents/{agent_name}.db`):
- `memories` — learned patterns, codebase knowledge, preferences
- Weight decay over time, LRU cache (max 3 open)
- Injected as context when sending messages to agents

**Backups** (filesystem-only):
- `~/.lazier/backups/` — timestamped file copies before writes
- Eviction by age (configurable, default 30 days)
- No DB rows — backups are plain files on disk

**Cross-platform**: `os.homedir()` not `process.env.HOME`

## Phase 6 — Git View (Done)

- Sidebar: branches, changes (staged/unstaged), history
- Diff viewer: unified / split toggle
- Commit panel: message input + commit button
- Stage/unstage via click + Stage All / Undo buttons
- Commit history loaded from `gitHistory` RPC
- Dynamic workspace cwd from editorStore

## Phase 7 — Plugins & Agents View (UI done, stubs remain)

Match `lazier-agents-plugins-view.png`.

- Three-column layout: section nav (Agents/Plugins/Skills) → agent list → tabbed config
- Config tabs: Overview, Model, Instructions, Tools, Skills, Settings
- Plugin/skill install stub (MVP). Full marketplace → V1.1.

## Phase 8 — Settings (Done)

- Config RPC bridge (getConfig/setConfig) replaces localStorage
- General: workspace path, auto-save
- Appearance: dark/light theme, accent color swatches
- Shortcuts: display-only reference
- AI: OpenRouter API key management
- Agent permissions matrix (all 5 agents × 7 capabilities)
- Approval rules (terminal, git push, file delete, secrets, deployments)

## Phase 9 — Shell, Search, Notifications (Partially done)

- Shell: `src/bun/shell/` — exec, fs, fff search, Bun.watch ✅
- PTY terminal: xterm.js + Bun.spawn with streaming I/O ✅
- Toast notifications for agent events (completed/failed/approval) ✅
- Global search across files, chats, commits, agents, commands, plugins ❌ pending

## Phase 10 — Context7 Docs Lookup (Done)

- context7 SDK integrated as a Context agent tool (`src/bun/agents/tools/docs-tools.ts`)
- Not a user-facing feature — agents use it internally for docs lookup

## Phase 11 — Packaging

- Linux: .deb + AppImage, auto-update via Electrobun Updater
- macOS/Windows: V1.1

---

# File Structure (Target)

```
src/
  shared/
    types.ts              # RPC schema, domain types
  bun/
    index.ts              # main process: delta + chat bridge + RPC
    config.ts             # settings.json lifecycle
    logger.ts             # pino logger
    rpc/
      index.ts            # Electrobun RPC bridge (file, shell, git, chat, backup)
    agents/
      agents.ts           # 5 agent definitions + budgets
      chat-bridge.ts      # delta engine ↔ webview event bridge
      tools/
        fs-tools.ts       # read/write/list actions
        shell-tools.ts    # run-command action
        git-tools.ts      # git status/diff/commit actions
        docs-tools.ts     # Context7 docs lookup
    db/
      index.ts            # registry DB bootstrap (app.db)
      schema.ts           # registry schema (chats, workspaces, agent_states)
      chat-schema.ts      # per-chat schema (messages)
      agent-schema.ts     # per-agent schema (memories)
      chat-manager.ts     # per-chat DB lifecycle (LRU, debounced writes)
      agent-manager.ts    # per-agent memory DB lifecycle (LRU, weight decay)
      repositories/       # CRUD for registry tables
    shell/
      exec.ts             # command execution factory
      fs.ts               # filesystem ops (read, write, list, search, trash)
      backup.ts           # filesystem backups before writes
    plugins/
      loader.ts           # plugin discovery
    lib/
      utils.ts            # cn() utility
      rpc-client.ts       # view-side RPC wrapper with subscriptions
  mainview/
    index.html
    main.tsx
    index.css
    App.tsx
    lib/crax/             # CRAX store
    components/
      top-bar/
      sidebar/
      status-bar/
      editor/             # CodeMirror 6 + explorer + xterm terminal
      chats/              # chat sidebar, tabs, input, message bubbles
      git/                # sidebar, diff viewer, commit panel
      plugins/            # agent list, config tabs, plugin/skill stubs
      settings/           # config UI with permissions matrix
    stores/
      chat-store.ts
      editor-store.ts
      view-store.ts
  packages/
    web/                  # Landing page (done)
```

---

# Engineering Reference

Technical grounding for implementers. Not product scope.

## delta-agents

- `createDeltaEngine`, `delta.agent`, `delta.action`, `delta.send`
- Budget + risk scoring + checkpoints for approval flow
- Map PRD model names to OpenRouter IDs at config layer only

## streamdown + react-markdown

- streamdown: streaming chat messages (incomplete markdown)
- react-markdown + gfm: static artifacts (plans with tables, checkboxes)

## fff

- `@ff-labs/fff-bun` for agent file/content search
- Used in explorer search and agent tools — not a user-facing feature

## xterm.js terminal

- MVP terminal via xterm.js + Bun.spawn PTY
- libghostty is **not** in MVP scope

## context7 SDK

- `@upstash/context7-sdk` — simpler than running MCP server process
- Context agent's lookup-docs tool wraps this

## safeTry + zod

- All module boundaries return `Result`
- All RPC params and external input validated with zod

## Electrobun RPC

- Shared types in `src/shared/types.ts`
- Main process handlers + view client — contract-first, no cycles

---

# Execution Strategy

## Dependency flow

```
src/shared/types.ts          ← no imports from bun/mainview
        ↓
src/bun/ (config, logger, db, agents, rpc)
        ↓
src/mainview/ (stores, components)
```

## Critical path (sequential)

1. ✅ Shared types + RPC schema
2. ✅ RPC bridge (main ↔ view)
3. ✅ App shell (top bar, nav, status bar)
4. ✅ Logger + config
5. ✅ Database schema (multi-DB architecture)
6. ✅ Agent engine + chat bridge
7. ✅ Chat view (core product surface)
8. ✅ Git view (stage/unstage/history wired)
9. ✅ Settings (config RPC bridge, permissions matrix)
10. ✅ xterm.js PTY wiring + notifications
11. Global search UI
12. Packaging

## Parallel work (after contracts locked)

| Agent owns | Domain |
|------------|--------|
| A | Database setup + repositories |
| B | Agent engine (delta, tools, bridge) |
| C | Editor view |
| D | Chat view |
| E | Git view |
| F | Settings + plugins stub |
| G | Shell + fff + global search |

## Sub-agent rules

Every sub-agent must:

1. Read `prd.md`, `design-decisions.md`, and the relevant file in `designs/mockups/` **before** coding — do not open PNGs
2. Follow AGENTS.md (no classes, safeTry, named params, etc.)
3. Not add features absent from product scope section above
4. Return summaries, not full file dumps

Architect reviews output against mockups and PRD before integration.

---

# Removed from prior draft (agent-invented — do not re-add)

These were in an earlier version of this plan but are **not** in the product spec:

| Invented feature | Why removed |
|------------------|-------------|
| Plan/Build mode toggle (Cmd+Shift+M) | PRD has execution flow, not a UI mode |
| Git worktrees (`.lazier/worktrees/`) | Not in PRD or designs |
| Chat filter "Archived" | PRD has archive as action; mockup uses status labels |
| Vim mode / minimap | Not in PRD or designs |
| Plugin hook registry (beforeFileWrite, etc.) | Not in PRD; MVP is stub UI |
| `previousView` in view store | Not in spec |
| OpenRouter model slugs in UI/docs | Models are implementation details per design-decisions |
| libghostty in Phase 2 | xterm.js is MVP; libghostty not scoped |
