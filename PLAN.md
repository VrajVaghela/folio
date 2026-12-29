# Folio implementation plan

Folio is an AI website builder: describe a page, watch a full site appear, edit it with follow-up prompts, save versions, and publish to `/p/[slug]`. This plan follows the chapter list from JS Mastery's Folio tutorial as the feature spec. The code is original.

## Goal

Ship a demoable Next.js app that builds, runs, and can be clicked through with no external keys. Real Clerk, PostHog, Postgres, Gemini, and Clerk Billing plug in through environment variables.

## Phases

### Phase 0 — Plan before code

- `PLAN.md` (this file)
- `ARCHITECTURE.md`
- `DESIGN.md` and `.cursor/rules/design-system.mdc`

### Phase A — Core product

1. Landing page with pricing, prompt box, and template entry points.
2. Auth: Clerk when keys exist; a local demo user when they do not. Dashboard is protected.
3. PostHog events: `signup`, `generate`, `save`, `publish`, `upgrade` (no-op logger when the key is missing).
4. Safety layer: HTML sanitization, prompt-injection guards, rate limits, plan usage limits.
5. Editor: prompt panel + live preview, follow-up edits.
6. AI generation through an OpenAI-compatible client (`LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`). Deterministic mock generator when the key is absent. Robust parser for fenced or malformed output.
7. Templates gallery.
8. Prisma persistence: users, orgs, projects, versions. SQLite when `DATABASE_URL` is unset.
9. Publishing to `/p/[slug]`.

### Phase B — Product operations

1. Free vs Pro limits, Clerk Billing when configured, mock upgrade otherwise.
2. Clerk Organizations / mock team switcher; projects belong to a user or an org.
3. PostHog feature flag, landing-hero A/B experiment, post-generate survey (local fallbacks).
4. Per-user AI cost tracking to the cent on the dashboard.
5. AI-user script that walks the funnel and writes analytics events.
6. Vercel config and README deploy steps.

## Constraints

- Stack: Next.js App Router, TypeScript, Tailwind, shadcn/ui, Prisma, Clerk, PostHog.
- No secrets in git. `.env.example` lists every variable and where to get it.
- Tests: AI output parser, safety layer, cost calculator. `typecheck`, `lint`, and `build` must pass.
- Do not publish the app.

## Done when

Both phases work locally with mocks, tests/lint/build pass, README covers each service, and screenshots exist for landing, editor, and dashboard at 1440px and 375px.
