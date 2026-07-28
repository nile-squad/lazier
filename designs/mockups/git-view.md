# Git View

Source: `../lazier-git-view.png` (1536×1024)
Last described: 2026-07-27

See also: [global-shell.md](./global-shell.md)

---

## Purpose

Git client + diff viewer. Simple — not GitHub Desktop clone.

---

## Layout

```
┌──────────┬─────────────────────────────┐
│ Git      │  Diff toolbar (Unified/Split)│
│ sidebar  ├─────────────────────────────┤
│          │  File path header            │
│ Branches │  Diff content (red/green)    │
│ Changes  │                              │
│ History  │                              │
├──────────┴─────────────────────────────┤
│  Commit message + Commit button          │
└──────────────────────────────────────────┘
```

---

## Git sidebar

### Branches section
- `main` — active, checkmark, short hash e.g. `a1b2c3d`
- `feat/oauth-flow` — badge: `3 ahead`
- `fix/login-error` — badge: `1 behind`
- `chore/update-deps`

### Changes section
Total count header, e.g. **Changes (7)**

**Staged** (expandable):
| File | Status |
|------|--------|
| `src/auth/oauth.ts` | Modified (M) |
| `src/middlewae/auth.ts` | Modified (M) — **mockup typo, use `middleware`** |
| `prisma/schema.prisma` | Added (A) |

**Unstaged** (expandable):
| File | Status |
|------|--------|
| `src/routes/auth.ts` | Modified |
| `src/lib/jwt.ts` | Modified |
| `.env.example` | Modified |
| `README.md` | Modified |

### History section
Commit list with avatar, message, author, relative time:
- "feat: add OAuth login with Google" — John Doe, 2h ago (HEAD)
- "fix: handle expired tokens" — Jane Lee, Yesterday
- "refactor: extract auth middleware" — Alex Kim, 2 days ago

---

## Diff viewer (main area)

### Toolbar
- File tab: `src/auth/oauth.ts`
- Toggle: **Unified** (active) / **Split**
- Small action icons (copy, etc.)

### Diff content
- Red lines = removed, green lines = added
- Line numbers in gutter
- Sample change: OAuth token fetch gains `Content-Type` header, `redirect_uri`, `grant_type` params

**Mockup artifact:** Line numbers in green section are broken/non-sequential. Implement standard sequential gutter.

Function context shown: `export async function handleOAuth(req: Request)`.

---

## Commit panel (bottom)

- Text area with sloth icon + placeholder: "Write a commit message..."
- Small action buttons: `+`, undo, branch icon
- Large violet **Commit** button with dropdown chevron

---

## Status bar (git-specific)

Shows sync: `0↑ 0↓ · No changes pushed` in center area.
