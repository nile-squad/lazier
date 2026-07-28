# Chats View

Source: `../lazier-chat-view.png` (1536×1024)
Last described: 2026-07-27

See also: [global-shell.md](./global-shell.md)

---

## Purpose

Work management, not casual messaging. Same outer shell as Editor — Chats sidebar replaces Explorer.

---

## Layout

```
┌──────────┬─────────────────────────────┐
│ Chats    │  Chat tabs (open chats)       │
│ sidebar  ├─────────────────────────────┤
│          │  Task title + description     │
│  search  │  Agent selector ("Talk to")   │
│  filters │  Conversation (scrollable)    │
│  list    │  Inline artifacts             │
│          ├─────────────────────────────┤
│          │  Chat input bar               │
└──────────┴─────────────────────────────┘
```

---

## Chats sidebar

### Header
- Title: **Chats**
- **+ New Chat** button
- Search: `Search chats... ⌘K`

### Filters (mockup shows)
`All` · `Active` · `Completed` · `Archived`

**Spec note:** PRD/design-decisions prefer pinned + chronological list with **status labels**, not an "Archived" filter tab. Archive is a per-chat *action*. Implement status labels; treat "Archived" filter as mockup artifact.

### Chat list items

Each row shows:
- Chat title (task name)
- Status badge: **In Progress**, **Active**, **Completed**, **Review**
- Pin indicator on pinned items
- Timestamp

Example items (placeholder):
| Title | Status |
|-------|--------|
| Implement OAuth | In Progress (pinned) |
| Fix login redirect bug | Completed |
| Add user preferences API | Active |
| Refactor auth middleware | Completed |

**Spec note:** Mockup also shows date group headers ("Yesterday", "May 20"). Design-decisions removed these — use flat chronological order only.

Chats support: rename, duplicate, archive, delete, pin (PRD).

---

## Chat tabs (top of main area)

Same mental model as editor file tabs:
- `Implement OAuth` (active), `Fix login redirect bug`, `Add user preferences API`
- Close button per tab

---

## Task header

- Title: **Implement OAuth** with star/pin icon
- Description: "Add Google OAuth and GitHub OAuth login to the application."
- Status badge top-right: **In Progress**

---

## Agent selector

Small horizontal row labeled **Talk to**:

| Agent | Icon | State |
|-------|------|-------|
| Lead | Panda/sloth | Selected (violet) |
| Backend | Terminal | Inactive |
| Frontend | Browser | Inactive |
| Context | Book | Inactive |
| QA | Test tube | Inactive |

Rules (design-decisions):
- Show **role names only** — not model names
- Lead is default; user primarily talks to Lead
- Chevron on each opens agent settings / temporary model override
- User can switch to any agent directly

---

## Conversation area

Occupies most of the page. No permanent right sidebar. No large workflow cards.

### Sample flow (placeholder)
1. **User:** "Add Google OAuth and GitHub OAuth login to the application."
2. **Lead:** Proposes plan with bullet points (providers, callbacks, persist accounts, protect routes, tests). Asks "Does this look good?"
3. **User:** "Looks good, go ahead."
4. **Lead:** "Great. I've kicked off the work..." + status line: "Lead is **planning** the implementation."

Messages show agent avatar, name, timestamp.

---

## Inline artifacts (expandable, in conversation)

Examples from PRD/mockup:
- Plan (markdown bullets)
- Files Changed
- Commands Executed
- Outputs / Reasoning Summary
- Logs
- Reviews

Never permanent sidebars. Expand inline like Cursor artifacts.

---

## Chat input

Bottom of main area:

| Element | Description |
|---------|-------------|
| Placeholder | `Talk to Lead...` (changes with selected agent) |
| Lazier icon | Opens model selection for current agent |
| Attach | Paperclip — file attachment |
| @ | Mention (files, agents, context) |
| / | Slash commands |
| Send | Purple button, right side |

---

## Lead-first rule

User talks to Lead by default. Lead coordinates Backend, Frontend, Context, QA behind the scenes. User can override by switching agent selector.
