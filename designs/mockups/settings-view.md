# Settings View

Source: **No mockup exists.** Derived from [prd.md](../../docs/internal/prd.md) and [design-decisions.md](../../docs/internal/design-decisions.md) only.

Last described: 2026-07-27

See also: [global-shell.md](./global-shell.md)

---

## Purpose

App configuration. Uses same global shell (top bar, activity nav with Settings active, status bar).

---

## Expected sections (PRD)

Implement as a simple settings page — no mockup to copy layout from. Follow design-system spacing and shadcn settings patterns.

### General
- Workspace path
- Auto-save toggle

### Appearance
- Dark / Light (dark first)
- Accent color (violet default)

### Shortcuts
- List all keyboard shortcuts
- Rebind support
- PRD: everything accessible without mouse

### AI
- API key input (stored encrypted locally)

### Agent permissions

Matrix — each permission configurable per agent or globally:

| Permission | Scope |
|------------|-------|
| Filesystem | read/write |
| Terminal | shell access |
| Git | commit, push |
| Network | outbound requests |
| Database | query/migrate |
| Browser | automation |
| Secrets | env/credential access |

### Approval rules

Configurable gates — require human approval before:

- Terminal commands
- Git push
- Deleting files
- Secrets access
- Deployments

---

## Layout guidance (no mockup)

- Single-column or two-column settings list inside main content area
- Grouped sections with headings
- No duplicate of Plugins & Agents config — Settings is app-level, not per-agent
- Keep minimal — design-decisions: remove clutter, not add it

---

## TODO

Add `lazier-settings-view.png` mockup when designed. Update this file when available.
