# Plugins & Agents View

Source: `../lazier-agents-plugins-view.png` (1536×1024)
Last described: 2026-07-27

See also: [global-shell.md](./global-shell.md)

---

## Purpose

Agent Factory — configure the default team, manage plugins and skills. Not just settings.

---

## Layout

Three columns inside main content:

```
┌────────┬──────────────┬─────────────────────┐
│Section │ Agent list   │ Agent config panel  │
│ nav    │              │ (tabbed)            │
│        │              │                     │
│ Agents │ Lead    ●    │ Overview | Model |  │
│ Plugins│ Backend      │ Instructions | Tools│
│ Skills │ Frontend     │ Skills | Settings   │
│        │ Context      │                     │
│        │ QA           │                     │
│        │              │                     │
│Market- │ + New Agent  │                     │
│place   │              │                     │
│ card   │              │                     │
└────────┴──────────────┴─────────────────────┘
```

---

## Section nav (column 1)

| Item | State |
|------|-------|
| **Agents** | Active |
| Plugins | Inactive |
| Skills | Inactive |

Bottom card:
- "Discover more plugins and skills"
- **Browse Marketplace** button (MVP: stub UI per PRD)

---

## Agent list (column 2)

### Header
- Title: **Agents**
- **+ New Agent** button (custom agents → V1.1; button can exist but feature deferred)

### Search
- `Search agents...` with filter icon

### Agent cards

Each card: icon, name, role tag, description, model name, status dot (green/blue/grey).

| Agent | Role tag | Model | Description |
|-------|----------|-------|-------------|
| **Lead** (selected, violet border) | Team Lead | Fable 5 | Strategic planning, task decomposition, coordination |
| Backend | Backend Engineer | Opus 5 | API, infrastructure, database, security |
| Frontend | Frontend Engineer | Kimi K3 | React, UI, accessibility, state |
| Context | Context Agent | Step Fun 3.7 | Code search, docs, repo understanding |
| QA | QA Engineer | Kimi Code 2.6 | Testing, verification, regression |

**Spec note:** Model names are OK here in config view. They must NOT appear in chat UI (design-decisions).

Selected card: violet border highlight.

---

## Agent config panel (column 3)

Shown for selected agent (Lead in mockup).

### Tabs
`Overview` · `Model` · `Instructions` · `Tools` · `Skills` · `Settings`

Each tab owns one concern — no duplicated info across tabs (design-decisions).

### Header
- Large agent icon
- Name "Lead" with edit pencil
- Role badge: **Team Lead** (violet)
- Description text
- **Save Changes** button (top right)
- **Enabled** toggle (on)

### Overview tab content

**Summary cards (2×2 grid):**

| Card | Value | Action |
|------|-------|--------|
| Model | Fable 5 | Change |
| Tools | 5 | View |
| Skills | 4 | View |
| Memory | On | View |

**Default Role Prompt** (editable textarea):
> You are the Team Lead. You break down complex goals into clear, actionable tasks. You think step-by-step, anticipate risks, and ensure alignment across the team. You communicate clearly and concisely.

**Description** field:
> Strategic planning, task decomposition, and overall coordination.

**Behavior tags** (editable chips):
Analytical · Proactive · Structured · Collaborative

**Metadata footer:**
- Created: May 12, 2026
- Last updated: May 25, 2026
- Updated by: Ronald
- Agent ID: `ag_01J2X8Y7Q3P6K1ZV8M4D9E` (copyable)

### Other tabs (PRD — content not shown in mockup)

| Tab | Edits |
|-----|-------|
| Model | Default model selection |
| Instructions | System prompt |
| Tools | Assigned tools |
| Skills | Installed skills |
| Settings | Memory permissions, execution permissions, enable/disable |

---

## Capabilities (PRD)

- Change default model
- Edit system prompt
- Assign tools
- Memory permissions
- Execution permissions
- Enable/disable agents
- Create custom agents (V1.1)
