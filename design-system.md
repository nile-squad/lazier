# KZ Design System

> A system for building consistent, accessible dashboard interfaces.
> Calm authority — an organized cockpit, not a marketing site.
> Last updated: 2026-07-20

---

## 1. Philosophy

Dashboards present dense information — users scan, decide, and act. Every surface, border, and text element should reinforce cognitive hierarchy so users can parse state and navigate without friction.

### 1.1 Core Principles

1. **Functional color.** Every color choice serves hierarchy, state, or semantics. Never decorative. The palette is intentionally limited — swap the accent in §2.1 and the entire system shifts.
2. **Surfaces must be distinguishable.** Adjacent surfaces need clear lightness separation so regions don't blend.
3. **Borders are structural.** They define regions, not decorate them. Visible at a glance or omit entirely. Solid colors, never opacity-based.
4. **Compact over sprawling.** Use tabs, scroll areas, and smart widgets. No popup dominates the screen. Content that doesn't fit scrolls within bounds.
5. **Mobile-first.** Users act from phones as often as desktops. Every surface, popup, and widget must work on a 375px viewport before scaling up. Use `min-h-[100dvh]` not `h-screen`.
6. **Anticipatory UX.** Anticipate user actions. Make the next step as easy as possible. Don't hide small things behind progressive disclosure — only hide things that are genuinely large or overwhelming.
7. **Consistency over novelty.** Uniform borders, padding, spacing. A cohesive design language beats clever individual components.
8. **Contrast is non-negotiable.** Text and its background must never share the same color family, same hue family, or same tint level. See §2.7.
9. **Popups are consistent.** One pattern per interaction type, reused everywhere.
10. **Light mode is first-class.** Not an afterthought. Same structural clarity in both modes.

### 1.2 Design Dials

Tune these to adjust the system's character without changing its rules:

| Dial | Default | Meaning |
|------|---------|---------|
| `DESIGN_VARIANCE` | 5 | Balanced — professional, not boring |
| `MOTION_INTENSITY` | 4 | Fluid CSS transitions, no perpetual animations |
| `VISUAL_DENSITY` | 5 | Spacious but functional — comfortable for daily use |

### 1.3 Experience-First Design

Design for how people **feel**, not just what they **do**. Every interaction is an emotional arc:

| Moment | User Feels | Design Response |
|--------|-----------|-----------------|
| First load | "This is organized" | Clear hierarchy, nothing screaming for attention |
| Scanning data | "I can see what matters" | Functional color, strong contrast, mono numbers |
| Taking action | "I know what will happen" | Clear button labels, predictable outcomes |
| Waiting | "It's working, I can relax" | Skeleton loaders, progress indicators, never blank screens |
| Success | "Done. That was easy." | Immediate confirmation, no unnecessary follow-up |
| Error | "I know what went wrong and how to fix it" | Specific messages, recovery actions, not "Something went wrong" |
| Returning | "Right where I left off" | Persistent state, remembered preferences, scroll position |

**Delight is restraint.** The user says "huh, that was nice" when the system does exactly what they expected — not when it surprises them with clever UI. Delight comes from:
- Actions that complete with visible, immediate feedback
- Transitions that communicate spatial relationships
- Loading states that feel fast because they show progress, not spinners
- Error messages that help, not blame
- Confirmation that's instant and clear, not a modal asking "are you sure?"

### 1.4 Anti-Slop Rules

These patterns are banned — they signal "default thinking":

| Banned | Why | Use Instead |
|--------|-----|-------------|
| `Inter`, `Roboto`, `Arial` fonts | Default fonts = default thinking | `Figtree`, `Geist`, `Outfit`, `Satoshi` |
| Centered hero with big H1 | Lazy layout, no visual tension | Left-aligned or asymmetric split |
| 3 equal cards in a row | Generic feature showcase | Asymmetric bento grid, zig-zag, or horizontal scroll |
| Purple/blue gradients on white | AI aesthetic cliché | Your accent with neutral base |
| `shadow-md` / `shadow-lg` | Heavy, generic shadows | Ultra-diffuse tinted shadows or no shadow |
| Neon glows / outer box-shadows | Visual noise | Inner borders, subtle tinted shadows |
| Generic placeholder names | Lazy, uninspired | Realistic, contextual content |
| AI copywriting ("Elevate", "Seamless") | Filler, not communication | Plain, specific language |
| `h-screen` for full-height | Breaks on iOS Safari | `min-h-[100dvh]` always |

---

## 2. Color System

### 2.1 The Swap Zone

All accent colors derive from 5 values. Change them and every brand token updates:

```
SWAP ZONE — Replace these values for your project
──────────────────────────────────────────────────

primary-hue:        145       ← accent hue (green=145, emerald=163, blue=220, red=25)
primary-chroma:     0.17      ← accent saturation (0.12=subtle, 0.17=standard, 0.22=bright)
neutral-hue:        247       ← neutral tint (247=slate, 260=blue-slate, 0=pure-gray)
neutral-chroma:     0.005     ← neutral tint amount (0=pure gray, 0.005=subtle, 0.02=visible)
sidebar-hue:        250       ← sidebar dark hue (250=navy, 260=deep-blue, 247=slate-dark)
```

### 2.2 Why OKLCH

All colors use OKLCH — a perceptual color space where lightness values match human perception. When adjusting colors, change the L (lightness) value and the visual weight changes predictably.

Format: `oklch(lightness chroma hue)` — e.g. `oklch(0.55 0.17 145)` means 55% light, 17% chroma, green hue.

### 2.3 Complete Light Mode Tokens

```css
:root {
  /* Canvas & Text */
  --background:          oklch(0.985 0.002 247);
  --foreground:          oklch(0.17 0.02 260);

  /* Cards & Surfaces */
  --card:                oklch(1 0 0);
  --card-foreground:     oklch(0.17 0.02 260);
  --popover:             oklch(1 0 0);
  --popover-foreground:  oklch(0.17 0.02 260);

  /* Primary (accent) */
  --primary:             oklch(0.55 0.17 145);
  --primary-foreground:  oklch(0.99 0 0);

  /* Secondary & Muted */
  --secondary:           oklch(0.965 0.005 247);
  --secondary-foreground: oklch(0.2 0.02 260);
  --muted:               oklch(0.965 0.005 247);
  --muted-foreground:    oklch(0.5 0.02 247);

  /* Accent (hover states) */
  --accent:              oklch(0.94 0.02 145);
  --accent-foreground:   oklch(0.25 0.05 145);

  /* Destructive */
  --destructive:         oklch(0.58 0.22 27);
  --destructive-foreground: oklch(1 0 0);

  /* Borders & Rings */
  --border:              oklch(0.88 0.01 247);
  --input:               oklch(0.88 0.01 247);
  --ring:                oklch(0.55 0.17 145);

  /* Sidebar (dark in both modes) */
  --sidebar:             oklch(0.17 0.02 250);
  --sidebar-foreground:  oklch(0.92 0 0);
  --sidebar-primary:     oklch(0.65 0.15 145);
  --sidebar-accent:      oklch(0.22 0.01 250);
  --sidebar-border:      oklch(0.25 0.01 250);

  /* Badge Semantic Colors */
  --badge-success-bg:    oklch(0.95 0.03 145);
  --badge-success-text:  oklch(0.4 0.12 145);
  --badge-danger-bg:     oklch(0.95 0.03 27);
  --badge-danger-text:   oklch(0.45 0.15 27);
  --badge-neutral-bg:    oklch(0.96 0.005 247);
  --badge-neutral-text:  oklch(0.45 0.02 247);
  --badge-info-bg:       oklch(0.95 0.02 247);
  --badge-info-text:     oklch(0.4 0.05 247);

  /* Brand Accent */
  --brand:               oklch(0.55 0.17 145);
  --brand-foreground:    oklch(1 0 0);
  --brand-muted:         oklch(0.55 0.17 145 / 15%);
  --brand-subtle:        oklch(0.55 0.17 145 / 8%);

  /* Radius Scale */
  --radius:              0.5rem;
  --radius-sm:           calc(var(--radius) * 0.6);
  --radius-md:           calc(var(--radius) * 0.8);
  --radius-lg:           var(--radius);
  --radius-xl:           calc(var(--radius) * 1.4);
  --radius-2xl:          calc(var(--radius) * 1.8);
  --radius-3xl:          calc(var(--radius) * 2.2);
  --radius-4xl:          calc(var(--radius) * 2.6);

  /* Motion */
  --ease-out:            cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out:         cubic-bezier(0.77, 0.175, 0, 1);
  --duration-fast:       150ms;
  --duration-normal:     200ms;
  --duration-slow:       300ms;
}
```

### 2.4 Complete Dark Mode Tokens

```css
.dark {
  --background:          oklch(0.145 0.005 260);
  --foreground:          oklch(0.93 0 0);

  --card:                oklch(0.185 0.005 260);
  --card-foreground:     oklch(0.93 0 0);
  --popover:             oklch(0.2 0.005 260);
  --popover-foreground:  oklch(0.93 0 0);

  --primary:             oklch(0.65 0.15 145);
  --primary-foreground:  oklch(0.1 0 0);

  --secondary:           oklch(0.22 0.005 260);
  --secondary-foreground: oklch(0.88 0 0);
  --muted:               oklch(0.24 0.005 260);
  --muted-foreground:    oklch(0.6 0 0);

  --accent:              oklch(0.25 0.03 145);
  --accent-foreground:   oklch(0.85 0.05 145);

  --destructive:         oklch(0.65 0.18 27);
  --destructive-foreground: oklch(0.98 0 0);

  --border:              oklch(0.28 0.005 260);
  --input:               oklch(0.28 0.005 260);
  --ring:                oklch(0.65 0.15 145);

  --sidebar:             oklch(0.11 0.005 260);
  --sidebar-foreground:  oklch(0.85 0 0);
  --sidebar-primary:     oklch(0.65 0.15 145);
  --sidebar-accent:      oklch(0.17 0.005 260);
  --sidebar-border:      oklch(0.22 0.005 260);

  --badge-success-bg:    oklch(0.25 0.04 145);
  --badge-success-text:  oklch(0.75 0.12 145);
  --badge-danger-bg:     oklch(0.25 0.04 27);
  --badge-danger-text:   oklch(0.75 0.15 27);
  --badge-neutral-bg:    oklch(0.24 0.005 260);
  --badge-neutral-text:  oklch(0.7 0 0);
  --badge-info-bg:       oklch(0.24 0.01 260);
  --badge-info-text:     oklch(0.7 0.02 260);

  --brand:               oklch(0.65 0.15 145);
  --brand-foreground:    oklch(0.1 0 0);
  --brand-muted:         oklch(0.65 0.15 145 / 15%);
  --brand-subtle:        oklch(0.65 0.15 145 / 8%);
}
```

### 2.5 Tailwind @theme Inline Block

Maps CSS variables to Tailwind utility classes. Place after your `:root` and `.dark` blocks:

```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-border: var(--sidebar-border);
  --color-brand: var(--brand);
  --color-brand-foreground: var(--brand-foreground);
  --color-brand-muted: var(--brand-muted);
  --color-brand-subtle: var(--brand-subtle);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
  --radius-xl: var(--radius-xl);
  --radius-2xl: var(--radius-2xl);
  --radius-3xl: var(--radius-3xl);
  --radius-4xl: var(--radius-4xl);
}
```

### 2.6 Key Color Decisions

| Decision | Rationale |
|----------|-----------|
| **Solid borders, not opacity-based** | `oklch(1 0 0 / 10%)` creates invisible borders in dark mode. Solid color borders are predictable everywhere |
| **Dark sidebar in both modes** | Dark sidebar against lighter content creates instant hierarchy. Navigation recedes; content gets focus |
| **Tinted neutrals in dark mode** | Pure neutral grays feel flat. A subtle undertone adds depth and pairs naturally with accent colors |
| **No transparent/blurred surfaces** | Frosted glass merges with background. Cards should be solid with clear borders |
| **Primary accent on focus rings** | The focus ring matches the accent — reinforces identity even in keyboard navigation |
| **Limited palette (accent + neutral only)** | More colors = more inconsistency. Two hues with lightness variants cover everything |

### 2.7 The Contrast Law (Non-Negotiable)

Text and background **must never** share the same color family, same tint level, or same hue at different saturations. Violating this makes text unreadable even when WCAG ratios pass.

**What "same family" means:**
```
WRONG (same family):
  text-slate-500 on bg-slate-50      ← both slate, too close
  text-green-600 on bg-green-50      ← same hue, decorative not functional
  text-blue-500 on bg-blue-50        ← same hue family

RIGHT (different families or high contrast):
  text-foreground on bg-card          ← near-black on white
  text-muted-foreground on bg-card    ← medium gray on white (4.5:1+)
  text-primary on bg-card             ← accent on white (different hue)
```

**Lightness rules:**
- If background is light (L > 0.8), text must be dark (L < 0.4)
- If background is dark (L < 0.3), text must be light (L > 0.8)
- Never put mid-tone text on mid-tone background (the "muddy zone")

---

## 3. Surface Hierarchy

### 3.1 Five Elevation Levels

```
Level 0:  bg-background     — page canvas
Level 1:  bg-card           — cards, panels, table containers
Level 2:  bg-popover        — dropdowns, popovers, tooltips
Level 3:  bg-sidebar        — sidebar (dark in both modes)
Level 4:  bg-muted          — section headers, table headers, dialog headers/footers
Level 5:  bg-sidebar-accent — sidebar hover, dark interactive states
```

### 3.2 Surface Contrast Rules

| Adjacent Surfaces | Minimum Lightness Delta | Border Required |
|-------------------|------------------------|-----------------|
| Background ↔ Card | 5% | Yes — `border-border` (full opacity) |
| Card ↔ Muted header | 3% | Divider line sufficient |
| Background ↔ Sidebar | 3% | Yes — `border-sidebar-border` |
| Card ↔ Popover | 2% | Yes — `border-border` + shadow |
| Dialog overlay | backdrop behind dialog | Dialog has own border + shadow |

### 3.3 Depth Through Color, Not Shadow

Shadows are expensive to render and look muddy on low-DPI screens. Use color contrast for hierarchy instead. Shadows are reserved for elevated surfaces that float above others:

- **Cards**: `border border-border` (no shadow, or ultra-subtle at most)
- **Dropdowns**: `border border-border shadow-lg` (shadow justified — it floats)
- **Modals**: `border border-border shadow-lg` (shadow justified — it overlays)

### 3.4 Text on Each Surface

Every surface has its own text rules. Never use the same text color on different backgrounds:

```
SURFACE              TEXT RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
bg-card (white)      text-foreground (primary)
                     text-muted-foreground (secondary)
                     text-primary (accent/action)
                     text-destructive (danger)

bg-muted (light)     text-foreground (primary)
                     text-muted-foreground (secondary)

bg-background        text-foreground (primary)
                     text-muted-foreground (secondary)

bg-sidebar (dark)    text-sidebar-foreground (primary)
                     text-sidebar-foreground/60 (secondary)

bg-primary           text-primary-foreground ONLY

bg-destructive       text-destructive-foreground ONLY
```

**Don't borrow text colors from a different surface.** `text-muted-foreground` on `bg-card` is fine. `text-muted-foreground` on `bg-muted` is wrong — same family, no contrast.

---

## 4. Borders & Radius

### 4.1 Sharp Outer, Rounded Nested

Outer/standalone surfaces get sharp edges. Nested items inside a container may use rounded corners. This creates a clear boundary — the container is the frame, contents are softened.

```
ROUNDED:
  Buttons          rounded-lg
  Inputs           rounded-lg
  Select triggers  rounded-lg
  Badges           rounded-full
  Nav items        rounded-lg     (nested inside sidebar)
  Avatars          rounded-full
  Tags             rounded-full

SHARP (never rounded):
  Cards
  Panels
  Columns
  Dialog wrappers
  Table containers
  Page containers
  Sidebar (the panel itself)
  Header bar
```

### 4.2 Solid Borders, Never Opacity-Based

Opacity-based borders (`border-white/10`) become invisible in dark mode. Always use `border-border` (CSS variable, solid, predictable).

### 4.3 Border Color Per Surface

| Surface | Border Color | Class |
|---------|-------------|-------|
| Card on light canvas | `--border` (light gray) | `border-border` |
| Dark sidebar | `--sidebar-border` | `border-sidebar-border` |
| Modal on dark overlay | `--border` | `border-border` |
| Table row separator | `--border` | `border-border` or fainter |

---

## 5. Typography

### 5.1 Font Families (Swap Zone)

Pick your fonts here. The system works with any sans-serif + monospace pair.

```
SWAP ZONE
─────────
sans-font:    'Figtree Variable', ui-sans-serif, system-ui, sans-serif
mono-font:    'Geist Mono Variable', ui-monospace, monospace
```

Recommended: `Figtree` or `Outfit` for sans, `Geist Mono` for monospace. Avoid `Inter`, `Roboto`, `Arial` — default fonts signal default thinking.

### 5.2 Type Scale

| Level | Size | Weight | Tracking | Line Height | Use |
|-------|------|--------|---------|-------------|-----|
| Display | `text-2xl` (28-32px) | 700 | `tracking-tight` | 1.2 | Page titles |
| H2 | `text-xl` (20-24px) | 600 | `tracking-tight` | 1.3 | Section headers |
| H3 | `text-base` (16-18px) | 600 | normal | 1.4 | Card titles |
| Body | `text-sm` (14-15px) | 400 | normal | 1.6 | Default text |
| Small | `text-xs` (12-13px) | 400-500 | `tracking-wide` | 1.4 | Labels, badges |
| Mono | `text-xs font-mono` (13px) | 400 | normal | 1.5 | Code, table numbers |

### 5.3 Typography Rules

- Body text never pure black — use `text-foreground`
- Page titles use `tracking-tight` — tighter letter spacing reads as more authoritative
- Numbers in tables use `font-mono` — monospace aligns digits for easy scanning
- Labels: `text-xs font-medium uppercase tracking-wider text-muted-foreground`
- Secondary text uses `text-muted-foreground` — never `text-gray-400` or similar hardcoded values
- No more than two font weights in one view

---

## 6. Spacing

### 6.1 Spacing Scale

| Context | Value | Class |
|---------|-------|-------|
| Page padding (mobile) | 16px | `p-4` |
| Page padding (desktop) | 32px | `p-8` |
| Section gap | 24px | `space-y-6` |
| Card gap (grid) | 16-24px | `gap-4` / `gap-6` |
| Card internal padding | 20-24px | `p-5` / `p-6` |
| Form field gap | 16px | `space-y-4` |
| Button gap | 12px | `gap-3` |
| Inline element gap | 8px | `gap-2` |

### 6.2 Responsive Padding

```
Mobile (< 640px):   p-4
Tablet (640-1024):  p-6
Desktop (> 1024):   p-8
```

Use: `p-4 md:p-6 lg:p-8` or simplified `p-6 lg:p-8`.

### 6.3 Section Rhythm

Default vertical rhythm between sections: `space-y-6`. Within a card: `space-y-4`. Between cards in a grid: `gap-4` or `gap-6`.

---

## 7. Cards & Panels

### 7.1 Standard Card Pattern

```
┌───────────────────────────────────────────────────┐
│ bg-card border border-border                      │
│                                                   │
│ ┌─ Header (optional) ─────────────────────────┐  │
│ │ bg-muted border-b border-border px-4 py-3   │  │
│ │ title (text-sm font-semibold) + action slot │  │
│ └─────────────────────────────────────────────┘  │
│                                                   │
│ ┌─ Body ──────────────────────────────────────┐  │
│ │ p-5 or p-6                                  │  │
│ └─────────────────────────────────────────────┘  │
│                                                   │
│ ┌─ Footer (optional) ─────────────────────────┐  │
│ │ border-t border-border bg-muted px-4 py-3   │  │
│ │ actions (right-aligned)                      │  │
│ └─────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────┘
```

### 7.2 Card Rules

- Background: `bg-card` — solid, never transparent
- Border: `border border-border` — full opacity
- Sharp edges — no rounded corners on outer card
- Header: `bg-muted border-b border-border px-4 py-3` — distinct from body
- Body: `p-5` or `p-6`
- Footer: `border-t border-border bg-muted px-4 py-3`
- **No nested cards** — use dividers (`divide-y divide-border`) instead of cards inside cards
- **No accent top border** — colored borders on one end of a card are banned
- **No heavy shadows** — border provides structure, shadow optional at most

### 7.3 Card Composition Guidelines

- Never pack title, description, action buttons, and close icon crammed in one corner
- Give each element adequate breathing room
- Use section dividers to separate logical groupings within a card
- Headers should span full width with title on left, utility actions on right
- For cards that need more content than fits, the body area should scroll while header and footer remain fixed
- Cards can be smart: resizable, draggable, or collapsible when needed — but these are enhancements, not defaults

---

## 8. Tables

### 8.1 Table Pattern

```
┌─ Table Container ────────────────────────────────────────┐
│ bg-card border border-border rounded-lg                  │
│                                                          │
│ ┌─ Header (bg-muted) ────────────────────────────────┐  │
│ │ text-xs font-medium text-muted-foreground           │  │
│ │ px-4 py-3 border-b border-border                   │  │
│ └──────────────────────────────────────────────────────┘  │
│ row 1 (border-b)                                         │
│ row 2 (border-b)                                         │
│ row 3                                                    │
│                                                          │
│ ┌─ Pagination (border-t border-border px-4 py-3) ────┐  │
│ └──────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### 8.2 Table Rules

- Header: `bg-muted text-xs font-medium text-muted-foreground px-4 py-3`
- Rows: `px-4 py-3 border-b`
- Numbers: `font-mono` for digit alignment
- No zebra striping — hover state only (`hover:bg-muted`)
- Pagination: `border-t border-border`
- **Don't overload tables** — show essential columns only; use cards or popups for details
- Use pagination or infinite scroll to avoid overwhelming the user
- Use sorting and filtering for data discovery
- Table header and footer should remain fixed; body scrolls when content overflows

---

## 9. Buttons

### 9.1 Four Variants

| Variant | Style | Use |
|---------|-------|-----|
| **Primary** | `bg-primary text-primary-foreground` | Main action |
| **Secondary** | `bg-card border border-border text-foreground` | Alternative action |
| **Ghost** | `text-muted-foreground hover:bg-muted` | Low-priority action |
| **Destructive** | `bg-destructive text-destructive-foreground` | Delete, revoke |

### 9.2 Button Rules

- **Hover:** change background only — never change text color on hover
- **Active:** `scale(0.97)` — tactile feedback
- **Focus:** `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` — thin ring
- **Static borders** stay static — never change border color on state
- All buttons: `transition-transform duration-150 active:scale-[0.97]`

### 9.3 Size Scale

| Size | Height | Class |
|------|--------|-------|
| `xs` | 24px | `h-6` |
| `sm` | 28px | `h-7` |
| `default` | 32px | `h-8` |
| `lg` | 36px | `h-9` |
| `icon` | 32px | `w-8 h-8` |
| `icon-sm` | 24px | `w-6 h-6` |

### 9.4 Action Naming

Use **verb + noun**. Never `Submit`, `OK`, `Confirm`, or bare verbs:

```
WRONG:  Confirm          RIGHT:  Delete Project
        OK                      Deploy to Production
        Submit                  Send Invitation
```

---

## 10. Inputs & Selects

### 10.1 Input Styling

```
h-11 rounded-lg border border-input
bg-transparent px-3 py-2.5
text-sm text-foreground
placeholder:text-muted-foreground
focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
disabled:opacity-50 disabled:cursor-not-allowed
```

### 10.2 Description Fields

**Always use Textarea, never Input for descriptions.** Descriptions are naturally multi-line. Use with appropriate rows (3-4 default) and the same styling pattern as inputs.

### 10.3 Focus Ring Standard

Use `ring-2` (thin), never `ring-3`. Thin rings are refined, non-distracting.

```
WRONG:  focus-visible:ring-3 focus-visible:ring-ring/50
RIGHT:  focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
```

### 10.4 Label Styling

```
Label:      text-sm font-medium text-foreground mb-1.5 block
Error:      text-xs text-destructive mt-1
Helper:     text-xs text-muted-foreground mt-1
```

### 10.5 Validation Display

- Validate on submit or on blur, never on every keystroke
- Flatten errors into `{ fieldName: string[] }` map
- Render `text-xs text-destructive mt-1` below each invalid field
- Never clear the form on validation failure — keep all field values intact

### 10.6 Select Styling

Always use a Radix-style `Select` component, never native `<select>`. Radix highlights items via `data-[highlighted]`, not CSS `:hover` — use `data-[highlighted]:bg-muted` for menu/select item states.

---

## 11. Badges

### 11.1 Badge Variants

| Variant | Background | Text | Use |
|---------|-----------|------|-----|
| Success | `bg-badge-success-bg` | `bg-badge-success-text` | Active, completed, success |
| Danger | `bg-badge-danger-bg` | `bg-badge-danger-text` | Errors, high priority, overdue |
| Neutral | `bg-badge-neutral-bg` | `bg-badge-neutral-text` | Default, low/medium priority |
| Info | `bg-badge-info-bg` | `bg-badge-info-text` | Informational, pending |

### 11.2 Badge Rules

- No glow, no gradient — flat color only
- Limited to defined variants (no amber, no purple, no blue)
- Pill shape (`rounded-full`) for all
- Badge text and background must be from different color families — never same hue
- Base: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium`

---

## 12. Dropdowns & Menus

### 12.1 Dropdown Content

```
Container:    bg-popover border border-border shadow-lg rounded-lg
              min-w-[160px] p-1

Item:         flex items-center gap-2 px-2 py-1.5 rounded-md text-sm
              data-[highlighted]:bg-muted data-[highlighted]:text-foreground
              cursor-default outline-none

Destructive:  data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive

Separator:    bg-border my-1
```

### 12.2 Menu Rules

- Max 8 items visible without scrolling — group with separators
- Icons recommended for all items (16x16)
- Radix `data-[highlighted]` for hover states, never CSS `:hover`

---

## 13. Popup / Modal Design System

### 13.1 Interaction Types → Component Mapping

| Interaction | Component | When |
|-------------|-----------|------|
| **Row actions** | ContextMenu | Table rows, cards — 3-dot + right-click from single actions array |
| **Non-row menu** | DropdownMenu | Header menus, bulk actions, filters |
| **Destructive confirmation** | AlertDialog | Delete, revoke, terminate — always with cancel |
| **Form / Create / Edit** | Full page modal | Create/edit complex entities |
| **Detail view** | Full page modal | Detailed entity view, optionally tabbed |
| **Multi-step wizard** | Dialog (wizard variant) | Onboarding, setup flows |
| **Slide-in panel** | Sheet | Side panels, mobile nav |
| **Selection picker** | Popover | Date picker, color picker |

### 13.2 Standard Dialog Pattern

```
┌─ DialogOverlay (backdrop-blur-sm) ────────────────────┐
│                                                        │
│  ┌─ DialogContent ──────────────────────────────────┐  │
│  │ bg-card border border-border shadow-lg           │  │
│  │ max-h-[75dvh] sm:max-h-[85vh]                    │  │
│  │                                                   │  │
│  │ ┌─ DialogHeader ────────────────────────────────┐│  │
│  │ │ bg-muted border-b border-border px-6 py-4     ││  │
│  │ │ [icon] Title + Description          [X close] ││  │
│  │ └──────────────────────────────────────────────┘│  │
│  │                                                   │  │
│  │ ┌─ Body (overflow-y-auto flex-1 px-6 py-5) ────┐│  │
│  │ │ form fields / content                        ││  │
│  │ └──────────────────────────────────────────────┘│  │
│  │                                                   │  │
│  │ ┌─ DialogFooter ───────────────────────────────┐│  │
│  │ │ border-t border-border px-6 py-4             ││  │
│  │ │             [Cancel]  [Action Button]       ││  │
│  │ └──────────────────────────────────────────────┘│  │
│  └─────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

### 13.3 Dialog Rules

- **Header always present** — icon + title, `bg-muted` for contrast, `border-b` divider
- **Close button** — ghost icon button, top-right
- **Body scrolls independently** — `overflow-y-auto flex-1 px-6 py-5`
- **Height:** `max-h-[75dvh]` mobile, `sm:max-h-[85vh]` desktop
- **Footer:** right-aligned, Cancel (left) + Primary action (right)
- **Width:** scale by complexity — small (default), medium for forms, large for complex, extra-large for detail views
- **Mobile:** full-width with built-in margins, not floating centered card
- **Complex content:** use tabs to split into sections
- **Animation:** scale + opacity, 200ms enter / 150ms exit

### 13.4 Don't Over-Explain

A title on a modal is enough. Sometimes just a form. Don't add description text, explainer copy, or helper paragraphs "just in case." The UI should speak through its intuitiveness. If you find yourself writing explanatory text in a dialog, reconsider the dialog's content — it's probably too complex.

### 13.5 Dialog Composition

- Don't cram title, description, close button, and actions into one corner — space elements with proper breathing room
- Use dividers to separate sections for visual hierarchy
- Footer actions should be clear: one primary action + cancel

### 13.6 Confirmation Dialog Pattern

For destructive confirmations only:
- Direct title: "Delete this item?" not "Are you sure?"
- Confirm button uses `variant="destructive"`
- Cancel is the default/safe action (left-most, focused)
- Compact — no forms, no extra content

### 13.7 Full Page Modal Pattern

Three modes: `view`, `create`, `edit`. Replaces raw dialogs for forms and detail views.

```
┌─ Full Page Modal ──────────────────────────────────────────┐
│                                                            │
│ ┌─ Header (h-16, bg-muted border-b) ─────────────────────┐ │
│ │  [← back]         Title / Subtitle            [×]      │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ ┌─ Tabs (optional, for view mode) ──────────────────────┐ │
│ │  horizontal scroll on mobile if >3 tabs                │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ ┌─ Body (overflow-y-auto flex-1) ───────────────────────┐ │
│ │  Tab content or direct children                       │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ ┌─ Footer (only when actions provided) ─────────────────┐ │
│ │                                     [Cancel]  [Save]  │ │
│ └────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

**Layout rules:**
- Mobile: full-width, `max-h-[75dvh]`, footer buttons stack vertically
- Desktop: inset with margins (peek of underlying page), rounded corners, `max-h-[85vh]`
- Header: fixed height, grid with back button + centered title + close button
- Body: scrolls independently
- Footer: shrink-0, right-aligned, only rendered when actions provided
- Tabs: line-style, horizontal scroll on mobile if >3
- Animation: subtle scale on enter/exit (150ms)

### 13.8 Wizard Dialog Pattern

For multi-step flows:
- Step indicator in header (dots for ≤6 steps, progress bar for more)
- Back button visible from step 2 onward
- Continue is always primary variant
- Each step validates before Continue
- Escape blocked during critical flows

### 13.9 Compact Popup Principles

**No popup should dominate the screen:**

1. **Reasonable height** — content dictates size; body scrolls; break into tabs if >6 fields
2. **Tabs over long scroll forms** — 3+ sections → tabs, each scrollable
3. **Scroll areas in body** — accept vertical scroll; sticky section headers; `scroll-margin-top` on inputs
4. **Smart widgets** — surface only what's needed: confirmations = AlertDialog only; status = state + one action
5. **Single primary action** — one "yes" per dialog; cancel always present
6. **Touch targets** — footer buttons ≥ 40px height; icon buttons ≥ 40px; 8px gap minimum

---

## 14. Row Actions Pattern

A unified context menu providing both a 3-dot dropdown (for discoverability and mobile) AND a right-click context menu (for desktop power users), driven by a single `actions` array.

**Principles:**
- Destructive actions auto-group at the bottom with a separator
- AlertDialog for destructive confirmations renders OUTSIDE the context menu (not nested inside a menu item)
- Each action has an icon for scanability
- If all actions are hidden, render just the children — no wrapping
- Hide the 3-dot trigger when rendering a custom trigger in an actions cell

---

## 15. Sidebar

### 15.1 Structure

```
┌─ Sidebar ──────────────────────────────────────┐
│ bg-sidebar (dark in both modes)                │
│                                                │
│ ┌─ Logo Section ────────────────────────────┐  │
│ │ px-5 py-4 flex items-center gap-3         │  │
│ └───────────────────────────────────────────┘  │
│                                                │
│ ┌─ Nav Items ───────────────────────────────┐  │
│ │ Inactive: sidebar-foreground/60            │  │
│ │   hover:bg-sidebar-accent                  │  │
│ │ Active: bg-sidebar-primary, white text     │  │
│ └───────────────────────────────────────────┘  │
│                                                │
│ ┌─ Bottom Section ──────────────────────────┐  │
│ │ border-t border-sidebar-border            │  │
│ └───────────────────────────────────────────┘  │
└────────────────────────────────────────────────┘
```

### 15.2 Sidebar Rules

- **Background:** `bg-sidebar` — dark in both modes for instant hierarchy
- **Width:** `w-64` desktop, Sheet on mobile
- **Nav items rounded** (nested inside sidebar panel)
- **Active state:** solid sidebar-primary, white text
- **Inactive:** `text-sidebar-foreground/60` with `hover:bg-sidebar-accent`

---

## 16. Form Patterns

### 16.1 Standard Form Layout

```
Container:  max-w-md or max-w-lg space-y-4

Field:      space-y-1.5
Label:      text-sm font-medium text-foreground mb-1.5 block
Input:      h-11 w-full rounded-lg border border-input
Error:      text-xs text-destructive mt-1
```

### 16.2 Description Fields

Always use Textarea for multi-line content. Single-line Input constrains the user and hides content.

### 16.3 Input Rules

- Full-width (`w-full`)
- Labels above inputs
- Labels: `text-sm font-medium`
- Focus: `ring-2 ring-ring ring-offset-2` (thin ring)
- Disabled: `opacity-50 cursor-not-allowed`
- Error: `border-destructive ring-destructive/20`

### 16.4 Password Fields

Every password input **must** include a show/hide toggle:

- Toggle sits inside the field on the trailing edge (InputGroup addon or absolute icon button)
- Default state: password hidden (`type="password"`)
- Toggle `aria-label`: “Show password” / “Hide password”; `aria-pressed` reflects visibility
- Icon: eye open when hidden (action = reveal), eye closed/off when visible (action = hide)
- Never rely on browser-only reveal; always ship an explicit control
- Same pattern on login, signup, and any change-password form

---

## 17. Motion & Transitions

### 17.1 The Animation Decision Framework

Before animating, ask:

1. **Should this animate at all?** The snappiest duration is `0ms`. Users who see an animation 100+ times a day shouldn't see it animated.
2. **What is the purpose?** Every animation must have a clear "why": spatial consistency, state indication, feedback.
3. **What easing?** Entering → `ease-out` (feels responsive). Moving on screen → `ease-in-out`. Never `ease-in` for UI — feels sluggish.
4. **How fast?** 150ms for buttons/hovers. 200ms for modals/dropdowns. Never exceed 300ms for UI interactions.

### 17.2 Motion as Communication

Motion answers questions the user didn't know they asked:

| Question | Motion answers it |
|----------|-------------------|
| "Did my click register?" | Button scale pulse on `:active` |
| "Where did that go?" | Element slides toward destination |
| "Is something happening?" | Skeleton pulse or progress bar |
| "Did it work?" | Success state fades in |

**The test:** If you remove the animation, does the user lose information? If yes, the animation is functional. If no, it's decoration — remove it.

### 17.3 Timing Reference

| Element | Duration | Easing | Details |
|---------|----------|--------|---------|
| Button press | 150ms | `ease-out` | `scale(0.97)` on `:active` |
| Modal enter | 200ms | `ease-out` | scale + opacity decelerates |
| Modal exit | 150ms | `ease-out` | faster than entrance |
| Dropdown enter | 150ms | `ease-out` | `scale(0.97) + opacity` |
| Dropdown exit | 100ms | `ease-out` | opacity only |
| Hover (cards) | 200ms | `ease` | subtle shadow shift |
| Toast enter | 250ms | `ease-out` | slide in from edge |

### 17.4 Motion Rules

- **Only animate `transform` and `opacity`** — GPU-accelerated, no layout thrash
- **No perpetual animations** — distract, drain battery, train users to ignore
- **No animation on keyboard-initiated actions** — instant response
- **Respect `prefers-reduced-motion`** — disable non-essential animations
- **Entrance longer than exit** — arriving feels deliberate, leaving feels quick
- **Slight delay better than race condition** — jittered backoff for retry/polling
- **Never animate from scale(0)** — start from `scale(0.95)` with `opacity: 0`
- **Asymmetric timing** — enter slowly when deliberate, exit always fast
- **CSS transitions beat JS under load** — CSS runs off main thread

### 17.5 What NOT to Animate

| Element | Why |
|---------|-----|
| Width/height | Causes layout reflow |
| top/left/right/bottom | Triggers layout — use transform |
| Border width | Layout reflow — use box-shadow |
| Font size | Layout reflow — use transform |
| Complex box-shadow | Expensive to render |
| Color transitions | Not GPU-accelerated — keep under 100ms |

---

## 18. Icons

Use a single icon library (recommended: Lucide React). Do not mix icon libraries.

| Context | Size | Class |
|---------|------|-------|
| Sidebar nav | 20px | `w-5 h-5` |
| Card icons | 20px | `w-5 h-5` |
| Button icons (inline) | 16px | `w-4 h-4` |
| Badge icons | 12px | `w-3 h-3` |
| Dialog header icon | 20px | `w-5 h-5 text-primary` |
| Dropdown item icon | 16px | `w-4 h-4` |

**Rules:** Default stroke 1.5. Consistent style throughout — no filled mixed with outlined.

---

## 19. Contrast Utility Specification

A pure function that checks WCAG 2.1 contrast ratio between two colors.

```typescript
type ContrastResult = {
  ratio: number           // e.g. 4.52
  wcagAA: boolean         // >= 4.5 normal, >= 3 large
  wcagAAA: boolean        // >= 7 normal, >= 4.5 large
  level: "AAA" | "AA" | "AA-large" | "fail"
  sameFamily: boolean     // true if both colors share hue family (< 30° difference)
  foreground: string      // resolved hex
  background: string      // resolved hex
  suggestion: {
    adjust: "foreground" | "background"
    direction: "lighter" | "darker"
    reason: string
  } | null
}
```

**Same-family check:** Beyond WCAG ratios, reject same-family text/background pairs (within 30° hue) when lightness difference is under 40% — these pairs feel muddy and unrefined even when ratios pass.

**Conversion:** All inputs → linear RGB → relative luminance → ratio per WCAG 2.1. OKLCH → OKLab → linear sRGB → sRGB.

---

## 20. Light Mode Implementation

### 20.1 Principles

- Remove forced dark mode classes — respect user OS preference
- Every CSS variable must have both light and dark values
- No hardcoded color values — always reference tokens

### 20.2 Structural Adjustments

| Region | Anti-Pattern | Correct Pattern |
|--------|-------------|-----------------|
| Page wrapper | Forced `dark` | Inherit user theme |
| Header | `bg-card/50 backdrop-blur` | `bg-card border-b border-border` |
| Sidebar | `bg-card/50 backdrop-blur` | `bg-sidebar` (dark in both modes) |
| Main content | Inherits dark | `bg-background` (explicit) |
| Cards | `bg-card/50 backdrop-blur` | `bg-card border border-border` |

### 20.3 Border & Surface Hardening

| Before | After |
|--------|-------|
| `border-border/40` | `border-border` (full opacity) |
| `bg-card/50 backdrop-blur-xl` | `bg-card` (solid) |
| `bg-emerald-500/10` badges | `bg-brand-muted` |
| `bg-black/40` code blocks | `bg-muted` |

---

## 21. Mobile-First Patterns

### 21.1 Viewport Constraints

Design for 375px width first. Use `min-h-[100dvh]` not `h-screen`.

| Element | Mobile | Desktop |
|---------|--------|---------|
| Dialogs | `max-h-[75dvh]` | `sm:max-h-[85vh]` |
| Sheets | `max-h-[85dvh]` | n/a |
| Dropdowns | max 8 items | same |
| Tables | card list | table view |
| Forms | single column | multi-column |

### 21.2 Touch Targets

- Minimum 44x44px for all interactive elements
- Icon buttons: 40px minimum, 44px preferred
- Spacing between touch targets: 8px minimum
- Footer buttons on mobile: minimum 40px height

### 21.3 Responsive Dialog Patterns

```
Mobile (< 640px):                    Desktop (≥ 640px):
┌─────────────────────┐             ┌─────────────────────────┐
│ Header              │             │ Header                  │
├─────────────────────┤             ├─────────────────────────┤
│ Body (scroll)       │             │ Body (scroll)           │
│ max-h-[60dvh]       │             │                         │
├─────────────────────┤             ├─────────────────────────┤
│ Footer (stacked)    │             │ Footer (side-by-side)   │
└─────────────────────┘             └─────────────────────────┘
Full-width, margins                  Centered, max-w-md
```

### 21.4 Table → Card Transformation

- **Desktop**: table view
- **Mobile**: card list (key info visible, secondary muted, tap → detail)

### 21.5 Form Optimization for Mobile

- `min-h-[100dvh]` for full-height sections
- Full-width inputs, labels above
- `inputMode="numeric"` for number fields
- `scroll-margin-top` on inputs near bottom of dialogs
- Native `<input type="date">` on mobile, custom calendar on desktop

### 21.6 Breakpoints

| Breakpoint | Width | Behavior |
|------------|-------|----------|
| Mobile | `< 640px` | Single column, sidebar as Sheet |
| Tablet | `640-1024px` | 2-column grids, sidebar hidden |
| Desktop | `> 1024px` | Full layout, sidebar visible |

### 21.7 Responsive Classes

```
Padding:    p-4 md:p-6 lg:p-8
Grids:      grid-cols-1 md:grid-cols-2 lg:grid-cols-4
Visibility: hidden md:block / md:hidden
```

---

## 22. Loading & Empty States

### 22.1 Skeleton Loaders

- Match the layout of content being loaded (same grid, same card sizes)
- Use `animate-pulse` on skeleton blocks
- Never show a spinner where you can show a skeleton
- If loading takes <100ms, don't show any loading state

### 22.2 Empty States

```
┌─ Empty State ──────────────────────────────────────────┐
│ [Icon: relevant to content type]                       │
│ w-12 h-12 text-muted-foreground                        │
│                                                        │
│ Title: text-base font-medium text-foreground           │
│ Description: text-sm text-muted-foreground text-center │
│                                                        │
│ [CTA Button] — describes what user gains               │
└────────────────────────────────────────────────────────┘
```

Rules:
- Always include an action — don't just say "nothing here"
- CTA: "Create your first..." guides the user forward

### 22.3 Error States

- Field-level: `text-xs text-destructive mt-1` below the field
- Page-level: icon + title + specific description + recovery action
- Never "Something went wrong"

---

## 23. Voice & Content

Copy is part of the design. Precise copy reduces confusion. Filler creates noise.

### 23.1 Capitalization

| Context | Style |
|---------|-------|
| Labels, buttons, titles, tabs | Title Case |
| Body text, helper text, toasts | Sentence case |

### 23.2 Action Naming

Verb + noun. Never `Confirm`, `OK`, `Submit`, or bare verbs.

### 23.3 Error Messages

Structure: **what happened + why + what to do next**. Never blame the user.

### 23.4 Toast Messages

- Name the specific thing that changed: `Project deleted`, not `Item deleted`
- No trailing period, no "successfully"
- Error toasts: what failed + brief reason, manual dismiss

### 23.5 Loading States

Use present participle + Unicode ellipsis (`…` not `...`): `Loading…`, `Saving…`, `Deploying…`

### 23.6 Number Rules

Use numerals for counts: `3 projects`, not `three projects`

---

## 24. Anti-Patterns (Comprehensive)

### 24.1 Color Anti-Patterns

```
WRONG                                           RIGHT
────────────────────────────────────────────    ─────────────────────────────
text-gray-500                                   text-muted-foreground
bg-gray-100                                     bg-muted
text-emerald-500                                text-primary
bg-emerald-500/10                                bg-brand-muted
text-purple-600/blue-500                        text-primary
bg-amber-100                                    bg-badge-neutral-bg
text-red-500                                    text-destructive
#000000 / #ffffff                               text-foreground / bg-background
border-white/10                                 border-border (solid)
```

### 24.2 Contrast Anti-Patterns

```
WRONG                                           RIGHT
────────────────────────────────────────────    ─────────────────────────────
text-slate-500 on bg-slate-50                   text-foreground on bg-card
text-green-600 on bg-green-50                   text-primary on bg-card
text-muted-foreground on bg-muted               text-foreground on bg-muted
```

### 24.3 Surface Anti-Patterns

```
WRONG                                           RIGHT
────────────────────────────────────────────    ─────────────────────────────
Card inside a Card                              Use dividers
bg-card/50 backdrop-blur-xl                     bg-card (solid)
border-border/40                                border-border (full opacity)
border-t-2 border-t-primary on cards            No accent top border
rounded-xl on Card                              Sharp edges (no corner rounding)
```

### 24.4 Modal Anti-Patterns

```
WRONG                                           RIGHT
────────────────────────────────────────────    ─────────────────────────────
Raw Dialog for create/edit/view                 Use FullPageModal
No scroll on dialog body                        overflow-y-auto
Multiple primary buttons in footer              One primary action
Nested AlertDialog inside DropdownMenu          Render outside at component level
No header on dialog                             Always icon + title header
10+ fields in one scrollable body               Split into tabs
```

### 24.5 Form Anti-Patterns

```
WRONG                                           RIGHT
────────────────────────────────────────────    ─────────────────────────────
Native <select> HTML element                    Radix Select component
Input for descriptions                          Textarea (min-h-[80px])
focus-visible:ring-3                            focus-visible:ring-2 (thin)
Label below input                               Label above input
Validate on every keystroke                     Validate on submit or blur
```

### 24.6 Responsive Anti-Patterns

```
WRONG                                           RIGHT
────────────────────────────────────────────    ─────────────────────────────
h-screen for full-height                        min-h-[100dvh]
Centered floating dialog on mobile              Full-width with margins
No touch target sizing                          h-10 minimum for buttons
Sidebar visible on mobile                       Sheet/drawer on mobile
Table on mobile                                 Card list view
```

### 24.7 Motion Anti-Patterns

```
WRONG                                           RIGHT
────────────────────────────────────────────    ─────────────────────────────
Perpetual spinning animation                    No looping animations
Animating width/height/top/left                 transform + opacity only
No prefers-reduced-motion respect               Disable non-essential
Raw sleep + manual backoff                      Jittered backoff
```

---

## 25. Quick Start: Swapping Colors

1. Pick your 5 Swap Zone values (§2.1)
2. Update light mode tokens (§2.3) and dark mode tokens (§2.4)
3. Update badge token hues to match new primary
4. Run contrast utility against all token pairs
5. Visual check in both modes

**Example palettes:**

| Name | primary-hue | primary-chroma | neutral-hue | neutral-chroma | sidebar-hue |
|------|-------------|----------------|-------------|----------------|-------------|
| Green | 145 | 0.17 | 247 | 0.005 | 250 |
| Emerald | 163 | 0.17 | 260 | 0.005 | 260 |
| Blue | 220 | 0.17 | 247 | 0.005 | 240 |

---

## 26. The "Huh, That Was Nice" Checklist

Before shipping any feature:

```
□ Can the user tell what just happened? (immediate feedback)
□ Does the user know what to do next? (clear next step)
□ Will the user be surprised by the outcome? (predictable)
□ Can the user recover from a mistake? (undo, back, cancel)
□ Does the loading state show what's coming? (skeletons)
□ Is the error message helpful? (specific, actionable)
□ Does the animation communicate spatial relationships?
□ Would removing this animation lose information?
□ Can the user complete this flow without reading?
□ Does the empty state guide the user?
```

---

*Version 1.1 — KZ Design System. Apply to any dashboard project by mapping §2.1 Swap Zone values and choosing fonts in §5.1. All other patterns are domain-agnostic.*
