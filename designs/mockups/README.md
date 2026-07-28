# Mockup Descriptions

> Pre-computed visual descriptions of every design mockup.
> **Agents: read these files instead of opening PNGs.** Images are reference only for humans.

Last described: 2026-07-27

## How to use

1. Read the relevant `.md` file below before implementing a view.
2. Cross-check with [prd.md](../../docs/internal/prd.md) and [design-decisions.md](../../docs/internal/design-decisions.md) — they override mockup placeholder content.
3. If a mockup conflicts with PRD/design-decisions, follow PRD/design-decisions and note the conflict here.

## Index

| View | Description | Source PNG |
|------|-------------|------------|
| Global shell | [global-shell.md](./global-shell.md) | All app views |
| Editor | [editor-view.md](./editor-view.md) | `../lazier-main-view.png` |
| Chats | [chat-view.md](./chat-view.md) | `../lazier-chat-view.png` |
| Git | [git-view.md](./git-view.md) | `../lazier-git-view.png` |
| Plugins & Agents | [agents-plugins-view.md](./agents-plugins-view.md) | `../lazier-agents-plugins-view.png` |
| Settings | [settings-view.md](./settings-view.md) | **No mockup — PRD only** |
| Landing page | [landing-page.md](./landing-page.md) | `../lazier-landing-page.png` |
| Logo / branding | [logo.md](./logo.md) | `../lazier-logo.svg` (preferred), `../lazier-logo.png` |

## Shared visual language (all app views)

- **Theme:** Dark-first. Background ~`#0B0B0F` range. Violet/purple accent (`#4D269C` in logo).
- **Typography:** Clean sans-serif (Outfit per design-system).
- **Corners:** Rounded. Minimal glow. No gradients everywhere.
- **Mascot:** Circular purple sloth/panda face — used in logo, chat input Lazier icon, commit message area.
- **Density:** Spacious but functional. IDE-like, not dashboard-like.

## Mockup known issues (placeholder artifacts — do not implement)

| Issue | Where | Correct per spec |
|-------|-------|------------------|
| Typo `middlewae` | git-view staged files | `middleware` |
| Broken diff line numbers | git-view diff gutter | Standard sequential line numbers |
| Date grouping "Yesterday, May 20" | chat-view sidebar | Chronological only, no date headers (design-decisions) |
| Filter tab "Archived" | chat-view sidebar | Archive is a chat *action*, not a filter tab; use status labels |
| Editor minimap | editor-view | Not in PRD — optional, don't prioritize |
| Model names in agent list cards | agents-plugins-view | OK in config view; hidden in chat UI per design-decisions |

## Updating descriptions

When a mockup PNG changes, re-describe it and update the "Last described" date in this file and the affected view file. One agent with vision should do this — don't make every agent re-read PNGs.
