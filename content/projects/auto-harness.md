---
title: "Auto-Harness"
date: 2026-04-17
draft: false
description: "A Claude Code meta-skill that inspects your installed harnesses, generates parallel variants, scores them against pattern probes, and emits a project-specific SKILL.md."
repo: "https://github.com/Mikerpen22/auto-harness"
post: "/posts/2026/04/auto-harness-frankensteining-my-way-to-a-better-agent/"
stack:
  - "Claude Code"
  - "Shell"
  - "MIT"
weight: 30
---

Auto-Harness builds a tailored Claude Code agent harness from a plain-language description of your project. It runs entirely inside a Claude Code session with no external runtime and a bounded subagent budget.

For the full backstory and design notes, see [Auto-Harness: Frankensteining my way to a better agent](/posts/2026/04/auto-harness-frankensteining-my-way-to-a-better-agent/).

## How it works

1. **Intake & environment recon** — restates the task as a concrete test scenario and scans `~/.claude/` for installed harnesses (`superpowers`, `ralph-loop`, `pr-review-toolkit`, and others).
2. **Route & compose** — picks a base pattern from a 6-pattern catalog (or blends two) and lets you choose standalone, compose, extend, or replace mode.
3. **Parallel variants & scoring** — asks for confirmation before spawning 3–5 variant builders in parallel, then ranks them with a judge subagent against pattern probes.
4. **Emit bundle** — writes a ready-to-use `SKILL.md` alongside its rationale, scorecard, experiment log, and evaluation protocol.

## Install

```bash
git clone https://github.com/Mikerpen22/auto-harness.git
cd auto-harness
./install.sh
```

Then invoke `/auto-harness` inside any Claude Code session.
