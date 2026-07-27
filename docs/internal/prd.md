# Lazier PRD

## Version

v1.0 (MVP)

---

# Vision

Lazier is an AI-native desktop coding workspace where developers work alongside an autonomous software engineering team.

Instead of interacting with a single AI assistant, developers collaborate with specialized agents that plan, implement, review, test, and maintain software while remaining fully in control of the codebase.

Lazier feels familiar from the first launch because it adopts proven IDE interaction patterns while introducing a completely different execution model beneath the surface.

---

# Mission

Reduce the amount of software a developer has to write manually while increasing quality and maintaining full visibility and control.

---

# Philosophy

## IDE First

Lazier is a code editor.

Not an AI app.

Developers should feel immediately comfortable.

---

## Agents, not Models

Users work with

* Lead
* Backend
* Frontend
* QA
* Context

Not

* GPT
* Claude
* Gemini
* Kimi

Models are implementation details.

---

## AI Should Feel Like A Team

Instead of asking one assistant repeatedly,

the developer delegates work to an engineering team.

---

## Familiar Wins

Don't invent interaction patterns unless necessary.

Use what developers already know.

Tabs.

Explorer.

Git.

Terminal.

Context menus.

Keyboard shortcuts.

---

# Target Audience

Primary

Professional software engineers.

---

Secondary

Freelancers.

Consultants.

Startup founders.

Open-source maintainers.

---

Not Intended For

Prompt engineers.

General consumers.

Students learning programming.

---

# Core Value Proposition

You continue coding exactly like today.

Meanwhile an autonomous engineering team works beside you.

---

# Product Pillars

## Familiar Workspace

Feels like a modern desktop IDE.

---

## Autonomous Team

Multiple specialized agents collaborate automatically.

---

## Full Visibility

Every decision can be inspected.

Nothing hidden.

---

## Human Control

Developer approves.

Developer edits.

Developer owns everything.

---

# Default Team

## Lead

Responsibilities

Planning

Coordination

Architecture

Task decomposition

Communication

Reviews

Default Model

Fable 5

---

## Backend

Responsibilities

API

Infrastructure

Database

Security

Server Logic

Default Model

Opus 5

---

## Frontend

Responsibilities

React

UI

Accessibility

State Management

Animations

Default Model

Kimi K3

---

## Context

Responsibilities

Code search

Retrieval

Documentation

Repository understanding

History

Default Model

StepFun 3.7

---

## QA

Responsibilities

Testing

Verification

Regression

Edge Cases

Default Model

Kimi Code 2.6

---

# Architecture

Developer

↓

Lead

↓

Planning

↓

Task Graph

↓

Backend

Frontend

Context

↓

QA

↓

Lead Review

↓

Developer Approval

---

# Workspace

Workspace contains

Project

Git repository

Chats

Files

Agent state

Plans

Artifacts

History

Configuration

---

# Navigation

Activity Navigation

Editor

Chats

Git

Plugins & Agents

Settings

Nothing else.

---

# Editor

Purpose

Traditional coding.

Layout

Explorer

Editor

Terminal

---

Terminal Tabs

Terminal

Insights

Output

---

Bottom Status Bar

Git branch

Context usage

Plan usage

Session duration

File size

Language

Date

Time

---

# Chats

Purpose

Work management.

Not messaging.

---

Sidebar

Search

Filters

Pinned

Chronological chat list

---

Chats behave like files.

They open in tabs.

Support

Rename

Duplicate

Archive

Delete

Pin

---

Main View

Conversation

Agent selector

Input

Artifacts

Inline expandable outputs

---

# Agent Selector

Appears above conversation.

Talk To

Lead >

Backend >

Frontend >

Context >

QA >

Chevron opens

Agent

Settings

Model selection

Temporary overrides

---

# Chat Input

Placeholder

Talk to Lead...

Icons

Lazier

Model selection

Attachment

Mention

Slash Commands

Send

---

# Agent Outputs

Inline

Expandable

Never permanent sidebars.

Examples

Plan

Files Changed

Commands Executed

Outputs

Reasoning Summary

Logs

Reviews

---

# Editor

Explorer

Folders

Files

Search

Context Menu

Terminal

---

# Git

Sidebar

Branches

Changes

History

Main

Unified Diff

Split Diff

Bottom

Commit Message

Commit

---

# Plugins & Agents

Purpose

Agent Factory

---

Sections

Agents

Plugins

Skills

---

Agent Configuration

Overview

Model

Instructions

Tools

Skills

Settings

---

Capabilities

Change default model

Edit system prompt

Assign tools

Memory permissions

Execution permissions

Enable/disable

Create custom agents

---

Plugins

Marketplace

Install

Update

Remove

Paid

Free

Verified

---

Skills

Small reusable capabilities.

Examples

Docker

Kubernetes

Terraform

OpenAPI

Laravel

Rails

Flutter

Stripe

Supabase

Postgres

---

# Agent Permissions

Filesystem

Terminal

Git

Network

Database

Browser

Secrets

Each configurable.

---

# Execution Model

Developer

↓

Lead

↓

Plan

↓

Agents execute

↓

Lead reviews

↓

Developer approves

---

# Memory

Workspace Memory

Shared

Project Memory

Persistent

Agent Memory

Scoped

User Memory

Reusable

---

# Approvals

Configurable.

Examples

Require approval

Terminal

Git Push

Deleting Files

Secrets

Deployments

---

# Notifications

Small.

Non-intrusive.

Examples

Backend finished.

QA found 2 failures.

Lead needs approval.

---

# Keyboard Shortcuts

Everything accessible.

No mouse dependency.

---

# Search

Files

Chats

Commits

Agents

Commands

Plugins

Everything searchable.

---

# Themes

Dark

Light

Dark first.

---

# Branding

Primary Color

Violet

Mascot

Minimal Sloth

Rounded

Professional

Friendly

No gradients.

Minimal glow.

---

# Landing Page

## Hero

Headline

Short.

Focused.

Shows

AI engineering team.

---

## Download

Immediately after hero.

Linux

macOS (Coming Soon)

Windows (Coming Soon)

GitHub

---

## Workspace Walkthrough

Editor

↓

Chat

↓

Git

↓

Plugins & Agents

Each

Large screenshot

Short explanation

Key benefit

---

## Footer

Minimal

Docs

GitHub

Privacy

Discord

License

---

# MVP

Editor

Chat

Multi-agent orchestration

Git

Terminal

Plugins

Agent management

Downloads

Linux

---

# V1.1

Custom agents

Marketplace

Workspace templates

More skills

---

# V2

Cloud sync

Team collaboration

Shared workspaces

Remote execution

Background agents

---

# V3

Distributed agent clusters

Multiple repositories

Cross-project memory

Organization knowledge graph

---

# Success Metrics

Time to first implementation

Average feature completion time

Accepted agent suggestions

Manual edits after generation

Daily active developers

Session duration

Repository retention

Plugin adoption

---

# Design Principles

* IDE first. AI second.
* Familiar over clever.
* Users interact with agents, not models.
* Chat is a workspace, not a chatbot.
* Multi-agent orchestration happens quietly.
* Advanced controls are discoverable, not overwhelming.
* Every screen should remove friction rather than add features.
* Human approval always exists where it matters.
* Developers own their code, workflow, and decisions.

---

## One addition I'd make after all these iterations

I think the slogan should summarize the entire philosophy in a single sentence.

> **Lazier is the desktop workspace where software is built by an AI engineering team, directed by you.**

That captures what makes Lazier different from Cursor, Claude Code, Codex, Windsurf, and similar tools: they're primarily AI assistants inside an editor, while Lazier is an editor built around the idea of **managing an autonomous engineering team** rather than a single conversational model.
