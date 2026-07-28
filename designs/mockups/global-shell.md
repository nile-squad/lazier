# Global Shell (all app views)

Shared chrome present on Editor, Chats, Git, Plugins & Agents, and Settings.

Source: consistent across all app mockups (`lazier-main-view.png`, `lazier-chat-view.png`, `lazier-git-view.png`, `lazier-agents-plugins-view.png`)

Last described: 2026-07-27

---

## Top bar

Left → right:

| Element | Description |
|---------|-------------|
| Logo | Purple sloth/panda circle + "Lazier" wordmark |
| Project selector | Dropdown, e.g. `lazier-app` |
| Branch indicator | Dropdown with branch icon, e.g. `main` |
| Preview | Button with play icon — opens preview of current project |
| Layout toggles | Small icons for panel visibility / layout mode |
| User avatar | Circle with initial, e.g. `R` |

No breadcrumbs in top bar (breadcrumbs appear inside editor area only).

---

## Left activity navigation

Narrow vertical strip (~icon width + padding). Exactly **5 destinations**:

| # | Label | Icon (approx) | Active state |
|---|-------|---------------|--------------|
| 1 | Editor | Files/folder | Violet/purple filled background |
| 2 | Chats | Chat bubble | Same when active |
| 3 | Git | Branch/graph | Same when active |
| 4 | Plugins & Agents | Puzzle piece | Same when active |
| 5 | Settings | Gear | Bottom of strip |

Rules:
- Dark background in both light/dark modes (design-decisions).
- Only 5 items. No dashboard, no extra activity bar icons.
- Active item: violet highlight. Inactive: muted, hover accent.

---

## Bottom status bar

Full width. Three zones:

### Left
- Git branch name, e.g. `main`
- Optional context label in editor view, e.g. `Context: app/page.tsx`

### Center
- **Plan usage** — progress bar + percentage, e.g. `68%`
- **Session duration**, e.g. `1h 24m Session` or `1h 24m`

### Right
- File size when in editor, e.g. `Size: 2.4 KB`
- Language/framework, e.g. `TypeScript React`
- Date, e.g. `May 25, 2026`
- Time, e.g. `10:42 PM`

Also required by PRD (may not be visible in all mockups): **context window usage**.

Git view additionally shows sync status: `0↑ 0↓ · No changes pushed`.

---

## Layout grid

```
┌──────────────────────────────────────────────────┐
│ Top bar: logo · project · branch · preview · user│
├──┬───────────────────────────────────────────────┤
│A │                                               │
│c │           Main content area                   │
│t │           (view-specific)                     │
│i │                                               │
│v │                                               │
│i │                                               │
│t │                                               │
│y │                                               │
│  │                                               │
│n │                                               │
│a │                                               │
│v │                                               │
├──┴───────────────────────────────────────────────┤
│ Status bar                                       │
└──────────────────────────────────────────────────┘
```

Activity nav = narrow left strip.
Main content = everything else between top bar and status bar.
View-specific sidebars (explorer, chats list, git panel) sit inside main content, adjacent to activity nav.
