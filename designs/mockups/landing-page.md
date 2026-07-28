# Landing Page

Source: `../lazier-landing-page.png` (1536×1024)
Last described: 2026-07-27

Also see: [COPYWRITING.md](../../COPYWRITING.md), PRD Landing Page section.

---

## Purpose

Marketing site for Lazier. Minimal copy, show the product, one download CTA.

---

## Layout

Single scrolling page. Dark background. Two major sections.

---

## Hero section (top)

### Left column — copy

| Element | Content |
|---------|---------|
| Logo | Sloth icon + "Lazier" |
| Headline | "AI team for **developers**." (developers in violet) |
| Subhead | "Plan, build, test and ship with a team of AI agents that work the way you do." |
| Primary CTA | Violet **Download for Linux** button with download icon |
| Secondary CTA | Outlined **View on GitHub** with GitHub logo |
| Platform note | Green dot + "Linux ready \| macOS and Windows coming soon" |

### Right column — app preview

Embedded screenshot/mockup of the Chats view showing multi-agent workflow. Same UI as [chat-view.md](./chat-view.md) but scaled down inside a window frame with macOS traffic-light dots.

---

## App preview details (embedded mockup)

Shows Chats view with:
- Pinned chat list with status tags (In Progress, Completed, Review)
- Active task: "Implement OAuth"
- Agent selector: Lead selected
- Lead proposes 5-step plan, user approves
- Status bar: Plan Usage 68%, 1h 24m, TypeScript + React badges

Left nav in preview shows icons (Chat active). Simplified compared to full app mockups — acceptable for marketing.

---

## Download section (bottom)

Centered block:

| Element | Content |
|---------|---------|
| Heading | "Get started on Linux" |
| CTA | Large violet **Download for Linux** with Tux penguin icon |
| Format | "Debian / Ubuntu (.deb)" |

**Rule (design-decisions):** Download appears once — hero + bottom section only. No repeated download blocks elsewhere.

---

## Body structure (PRD — scroll sections)

Page scrolls through product views. Each section:
- Full-width screenshot
- Short title
- Concise explanation
- Why it matters

Order: Editor → Chat → Git → Plugins & Agents

Mockup shows hero + download only; full scroll sections may extend below fold.

---

## Footer (PRD)

Minimal:
- Logo
- Docs
- GitHub
- Privacy
- Discord
- License

---

## What NOT to include (design-decisions)

- Long marketing paragraphs
- Feature grids / walls of text
- Repeated download sections mid-page
- AI cliché copy ("Elevate", "Seamless")
