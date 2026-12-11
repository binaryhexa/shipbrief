# ShipBrief

**Turn GitHub commits into client-ready progress portals with built-in Scope-Creep Guard.**

Built for freelance developers and small software studios who want to stop writing Friday status emails and stop losing money to unpaid "one more quick tweak" requests.

---

## Quick Start

```bash
npm install
npm run dev
```

Open:
- **Landing Page + Live GitHub Demo:** `http://localhost:3000`
- **Developer Dashboard:** `http://localhost:3000/dashboard`
- **Sample Client Portal:** `http://localhost:3000/p/acme-commerce-revamp`

Optional environment variables (see `.env.example`):
- `GITHUB_TOKEN` — increases GitHub API limit from 60 to 5,000 req/hr.
- `OPENAI_API_KEY` — upgrades commit translation to LLM executive summaries (automatically falls back to the built-in smart rule translator when empty).

---

## Modular Architecture

Every module is intentionally small, typed, and separated by responsibility:

```text
src/
├── types/project.ts              # Core domain models
├── lib/
│   ├── utils.ts                  # Pure formatting & repo parsing helpers
│   ├── validation.ts             # Zod schemas for all API inputs
│   ├── github/
│   │   ├── client.ts             # GitHub API commit fetcher + graceful fallback
│   │   └── translator.ts         # Commit-to-client translator (OpenAI + rule engine)
│   └── storage/
│       ├── repository.ts         # ProjectRepository interface (swap JSON -> Supabase here)
│       ├── seed.ts               # Sample client project seed
│       └── json-store.ts         # Local JSON persistence (data/shipbrief.json)
├── components/
│   ├── ui/                       # Button, Badge, Card primitives
│   └── layout/                   # Navbar & Footer
├── features/
│   ├── landing/                  # Hero, LiveDemoWidget, FeatureGrid, Pricing, CTA
│   ├── dashboard/                # Sidebar, CreateModal, GitHubSync, Milestones, ScopeGuard
│   └── portal/                   # PortalView, Header, MilestoneTimeline, UpdateFeed, ScopeRequest
└── app/
    ├── page.tsx                  # Marketing Landing Page
    ├── dashboard/page.tsx        # Developer Dashboard
    ├── p/[slug]/page.tsx         # Shareable Client Portal
    └── api/                      # REST endpoints (projects, sync, milestones, scope-requests, demo)
```

---

## Go-To-Market & Selling Guide

Read [docs/LAUNCH_PLAYBOOK.md](./docs/LAUNCH_PLAYBOOK.md) for the complete step-by-step guide covering:
1. Deploying to Vercel & connecting Supabase
2. Accepting global USD payments from Indonesia (Polar.sh / Lemon Squeezy)
3. Recording your demo video
4. Ready-to-use launch posts & outreach templates (Reddit, X, Hacker News, Product Hunt, DM outreach)
