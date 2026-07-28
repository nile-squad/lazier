# Editor View

Source: `../lazier-main-view.png` (1536×1024)
Last described: 2026-07-27

See also: [global-shell.md](./global-shell.md)

---

## Purpose

Traditional coding workspace. Explorer + tabbed editor + bottom terminal panel.

---

## Layout

Three regions inside main content (left to right, top to bottom):

```
┌──────────┬─────────────────────────────┐
│ Explorer │  Tab bar (open files)       │
│          ├─────────────────────────────┤
│  tree    │  Breadcrumbs                │
│  search  │  Code editor (CodeMirror)   │
│          │  [minimap on far right]     │
├──────────┴─────────────────────────────┤
│  Terminal panel (tabbed)                 │
└──────────────────────────────────────────┘
```

---

## Explorer (left panel)

- Header: project root name, e.g. `LAZIER-APP`
- Search bar with filter icon
- Collapsible folder tree:
  - `.lazier`, `.vscode`
  - `apps/web/` expanded — `app/`, `components/`, `hooks/`, `lib/`, `styles/`
  - Config files: `.env.local`, `.gitignore`, `next.config.mjs`, `package.json`, `tsconfig.json`
  - `packages/`, `scripts/`
- Active file highlighted in tree
- Context menu on right-click (PRD — not shown in mockup)

---

## Editor area (center)

### Tab bar
- Multiple open file tabs with close buttons
- Example tabs: `page.tsx` (active), `auth.ts`, `user.model.ts`, `route.ts`, `package.json`
- Unsaved indicator on dirty tabs (PRD)

### Breadcrumbs
- Path segments below tabs, e.g. `apps › web › app › page.tsx › Home`

### Code editor
- Line numbers in gutter
- Syntax highlighting (TypeScript/JSX in mockup)
- Minimap on far right edge — **mockup shows it; not in PRD. Optional, low priority.**

### Sample content (placeholder only)
`page.tsx` imports Hero, Features, CTA components; renders them in a `min-h-screen bg-zinc-950` main.

---

## Terminal panel (bottom)

### Tabs — exactly these three
| Tab | Purpose |
|-----|---------|
| **Terminal** | Shell output (default active) |
| **Insights** | AI-generated observations |
| **Output** | Build/tool output |

**Not** Problems, Debug Console, or VS Code clones (design-decisions).

### Terminal content (placeholder)
- Shell prompt showing branch + project
- Command: `npm run dev`
- Next.js dev server output with local/network URLs
- Shell selector dropdown (`bash`), add/split/kill/collapse controls on right

---

## Status bar (editor-specific)

Left adds: `Context: app/page.tsx` before or alongside branch info.

---

## Interactions (PRD, not visible in mockup)

- Cmd+S saves via RPC
- Context menu on files: open, rename, delete, etc.
- File search in explorer
