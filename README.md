# Imran Pathan — GitHub-Driven Retro Developer Portfolio

A GitHub-powered developer portfolio built with **Next.js 15 (App Router), TypeScript, Tailwind CSS, and Markdown**, designed in a **Retro 90s / Windows 95 Web Aesthetic**.

---

## How GitHub Controls This Portfolio (Zero Manual Frontend Edits)

### 1. Automatic Project Discovery (`GITHUB_USERNAME`)
Every public, non-archived repository under `GITHUB_USERNAME` (default: `imranpathan0603`) is automatically discovered via the GitHub API:
- Extracts repository metadata, languages, topics, live demo URL (`homepage` or deployment URL in `README.md`), and screenshots.
- Parses `README.md` sections (`Overview`, `Problem`, `Solution`, `Features`, `Architecture`, `Challenges`) without inventing unsupported details.
- Categorizes each project automatically into engineering domains (`Zoho & Business Automation`, `AI & Intelligent Systems`, `Full Stack Applications`, `Backend & APIs`, `Developer Tools & Utilities`).

### 2. Automatic Evidence-Based Skills (`src/lib/skills/extractor.ts`)
Skills are derived from repository languages, dependency manifests (`package.json`, `pom.xml`, `requirements.txt`), config files (`plugin-manifest.json`, `catalyst.json`, `Dockerfile`, `render.yaml`), and README evidence—never fabricated percentages.

### 3. Separate Markdown Content Repository (`GITHUB_CONTENT_REPO`)
Create a separate public repository (e.g. `imranpathan0603/portfolio-content`) and set:
```env
GITHUB_CONTENT_REPO=imranpathan0603/portfolio-content
GITHUB_CONTENT_BRANCH=main
```
Push `.md` files with frontmatter:
```markdown
---
title: "Your Article Title"
slug: "your-article-slug"
description: "Short summary shown on cards."
category: "Backend Engineering"
tags: ["Java", "Spring Boot"]
publishedAt: "2026-12-11"
updatedAt: "2026-12-11"
contentType: "Problem Solving" # Blog | Test Case | Problem Solving | Technical Guide | Case Study
status: "published" # Use "draft" to keep unpublished
---
```
Until `GITHUB_CONTENT_REPO` is configured, starter articles from `/content` are served automatically.

### 4. Synchronization & Webhooks (`/api/github/sync`)
- **ISR + ETag Cache:** Pages revalidate every `PORTFOLIO_CACHE_TTL_SECONDS` (default `300s`), and GitHub requests use `If-None-Match` ETags so `304 Not Modified` responses do not consume core rate-limit quota.
- **Instant Webhook Sync:** Configure a GitHub Webhook on your repositories pointing to `POST /api/github/sync` with `GITHUB_WEBHOOK_SECRET` (HMAC SHA-256).
- **Graceful Degradation:** If GitHub is rate-limited or unreachable, the app falls back to cached data or `data/portfolio-snapshot.json`.

---

## Local Development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.
