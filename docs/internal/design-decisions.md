I actually think we've converged on a very coherent design language. More importantly, we've removed quite a few things that looked "cool" but made Lazier feel like another AI app instead of a tool developers would actually live in.

Here's a recap of everything we've settled on.

---

> **For agents:** Visual layout details are in [designs/mockups/](../designs/mockups/). Read those instead of opening PNGs.

# Overall Product Philosophy

### AI-native, IDE-first

The product should feel like a modern code editor first.

Not an AI app.

Not ChatGPT with files.

Not Cursor cloned.

Developers should already understand almost everything from the first launch.

The innovation is the orchestration engine, not the interface.

---

### Familiar without being a VS Code clone

We deliberately moved away from VS Code aesthetics.

No VS Code-specific concepts like

* Outline
* Timeline
* Live Share
* Problems panel
* Activity bar clones

Instead we're building a native desktop application inspired by editors.

Think

> "Feels like an IDE."

instead of

> "Looks exactly like VS Code."

---

# Navigation

Minimal left navigation.

Only a few destinations.

```
Editor

Chats

Git

Plugins & Agents

Settings
```

No unnecessary icons.

No dashboard feeling.

---

# Editor View

The editor is the traditional coding workspace.

Explorer replaces the second column.

Main editor uses tabs.

Bottom panel is a terminal.

We also changed the terminal tabs.

Instead of

```
Problems

Output

Debug Console
```

we now have

```
Terminal

Insights

Output
```

Insights is AI-generated observations.

---

Bottom status bar became much more useful.

Instead of VS Code stats we now have

Left

* Git branch

Center

* Plan usage
* Session duration

Right

* File size
* Language
* Date
* Time

Also

Context Window usage lives in the status bar.

---

# Chat View

This became the strongest part of the product.

---

Explorer becomes Chats.

Same layout.

Just different content.

Sidebar contains

* Search
* Filters
* Pinned
* Chronological chat list

We removed

```
Today

Yesterday

Older
```

because they add noise.

Simple chronological ordering is enough.

---

Chats open exactly like files.

Every chat becomes a tab.

Exactly the same mental model as editing code.

---

# Lead-first communication

The user primarily talks to

Lead

not

Backend

Frontend

etc.

The Lead coordinates everyone.

---

But users can explicitly switch.

```
Talk to

Lead >

Backend >

Frontend >

Context >

QA >
```

Each card has a chevron.

Clicking switches the active conversation.

---

Users can also directly reach any long-running agent.

The Lead isn't a bottleneck.

---

# Agent presentation

One of the biggest improvements.

Originally we exposed models.

We removed that.

Users think about

Lead

Backend

Frontend

Context

QA

Not

Fable

Opus

Kimi

etc.

Models are implementation details.

---

Only the Lead subtly exposes its current model.

Every other agent only shows

Role

Backend Engineer

Frontend Engineer

QA Engineer

Context Agent

etc.

Changing models happens

through

...

menu

or

Lazier icon.

Not through the UI constantly shouting model names.

---

# Chat Layout

This changed the most.

Initially too much space was spent on dashboards.

We moved back toward Cursor.

The chat is mostly...

chat.

Conversation occupies almost the entire page.

---

Removed

* large workflow cards
* duplicate agent sections
* right information sidebar

Instead

Small agent selector lives above the conversation.

Everything else stays inside the conversation.

---

Agent-specific information like

Outputs

Approved Commands

Plan

Files Changed

Logs

should expand inline.

Just like Cursor artifacts.

No permanent inspector panel.

---

Input

Input became much cleaner.

Icons

```
Lazier

Attach

@

/
```

The Lazier icon opens

Model Selection

for the currently selected agent.

Placeholder

```
Talk to Lead...
```

not

```
Talk to Fable 5
```

---

# Git View

Git became

Git client

*

Diff viewer

not

GitHub Desktop.

Sidebar

* Branches
* Changes
* History

Main

Unified / Split diff

Bottom

Commit message

Commit button

Simple.

---

# Plugins & Agents

This evolved into the Agent Factory.

Not just settings.

---

Left

```
Agents

Plugins

Skills
```

---

Middle

Agent list

Lead

Backend

Frontend

Context

QA

Search

New Agent

---

Right

Tabbed configuration

Overview

Model

Instructions

Tools

Skills

Settings

---

Major cleanup

We removed repeated information.

Instead of showing

Lead

Description

Role

Model

Description

Behavior

etc.

multiple times,

everything now has one place.

Overview is a summary.

Model edits model.

Instructions edits prompt.

Tools edits tools.

Skills edits skills.

No duplicated data.

---

Plugins

Plugins and Skills are installable.

Free or paid.

Marketplace experience.

Not bundled into agent settings.

---

# Branding

Dark-first.

Purple/Violet accent.

Rounded corners.

Minimal glow.

No gradients everywhere.

No AI clichés.

---

Logo

Stylized Sloth.

Friendly.

Simple.

Circular icon.

Flat enough to be memorable.

Can also be used inside the chat input as the

Agent Configuration

button.

---

# Landing Page

This also became much simpler.

Hero

Minimal copy.

Not marketing fluff.

We shortened it significantly.

Avoid long paragraphs.

---

Download

Only appears once.

Immediately below the hero.

No repeated download sections later.

---

Body

Instead of feature grids everywhere,

the page simply scrolls through

Editor

↓

Chat

↓

Git

↓

Plugins & Agents

Each section

* full-width screenshot
* short title
* concise explanation
* why it matters

No walls of text.

---

Footer

Minimal.

Logo.

Links.

GitHub.

Documentation.

Privacy.

Done.

---

# The design principles we kept returning to

These became almost like rules for Lazier:

* IDE first, AI second.
* Familiar interactions over novel ones.
* Users think in agents, not models.
* Chat is the primary workspace, not a dashboard.
* Advanced capabilities stay discoverable, not constantly visible.
* Every screen should remove clutter instead of adding it.
* If Cursor already solved an interaction well, don't reinvent it unless there's a clear improvement.
* Multi-agent orchestration is the innovation; the UI should quietly support it rather than compete for attention.
