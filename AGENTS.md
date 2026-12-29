# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Project Overview

MiriLog — a personal blog by Michael Shih.

- **Site URL**: https://mirilog.netlify.app/

## Build & Dev Commands

```bash
# Local dev server with drafts
hugo server -D

# Production build (matches Netlify)
hugo --gc --minify

# Create new post
hugo new posts/my-post-title.md
```

## Architecture

- `config.toml` — All site configuration: metadata, menus, theme params, social links, i18n (en/fr)
- `content/posts/` — Blog posts in Markdown with front matter
- `content/about.md` — About page
- `layouts/shortcodes/` — Custom shortcodes (e.g., `embed-pdf.html`)
- `static/` — Static assets (images, JS)
- `themes/hello-friend-ng/` — Theme with its own layouts, assets (SCSS), i18n, and archetypes

## Key Conventions

- Theme toggle enabled (`enableThemeToggle = true`)
- Posts use the archetype at `archetypes/default.md`; theme also provides `archetypes/posts.md`
- `.gitignore` excludes `/public` and `/resources` (generated dirs)

## Content Workflow

Posts are Markdown files in `content/posts/`. Front matter follows Hugo conventions (title, date, draft, tags, categories, series). Set `draft: true` to hide from production builds; use `hugo server -D` to preview drafts locally.

## Customization Points

- To override theme templates: copy from `themes/hello-friend-ng/layouts/` into top-level `layouts/`
- Custom CSS/JS: add paths to `customCSS`/`customJS` arrays in `config.toml`
- Logo text currently set to `$ cd /home/` with `>` mark

## Design Context

### Users
- **Primary**: Michael himself — future-me looking up how I solved something
- **Secondary**: Peer backend/infra engineers who appreciate monospace and terminal aesthetics
- **Tertiary**: Non-engineers who land via search — design should be readable, not alienating

### Brand Personality
**Curious, grounded, tinkering** — like a lab notebook. Exploring ideas openly, showing the process.

### Aesthetic Direction
- Minimal, content-first, monochrome: Geist for everything, Geist Mono for code only (self-hosted in `themes/mirilog/static/fonts/`)
- Three weights (400 text, 600 emphasis, 700 headings), two radii (6px small, 12px blocks), one block gap (`--flow`) — all tokens in `tokens.css`
- References: Threads (text-first canvas), Karpathy, Lilian Weng
- Anti-references: decorative chrome of any kind (tag pills, badges, cards, borders, dividers, grain; the nav pill is a state indicator, not decoration), terminal cosplay (`~/posts`, `>` prompts), italic serif titles, negative letter-spacing, scroll-reveal
- Theme: system-follows (`prefers-color-scheme`) with a manual toggle; both modes first-class
- Accent: Ubuntu orange, one value per scheme, used for links in writing, focus rings, and your place in a post (reading progress, a jumped-to footnote)
- Tags: plain links in the post meta line

### Design Principles
1. Content is the interface — homepage IS the post list
2. Hierarchy comes from size, weight and spacing, never from boxes or lines
3. Six color tokens in `themes/mirilog/assets/css/tokens.css`, two text greys; a new shade needs a reason
4. Ubuntu orange means "link" or "you are here"; it is never decoration
5. GFM is first-class — tables, task lists, footnotes and code styled as core content
6. Motion explains a change (page transition, nav pill, docked title, theme reveal) or confirms a press; nothing repeats while you scan, and everything honours reduced motion

See `FORopus.md` for the reasoning behind the current theme.
