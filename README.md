# Folio

Folio is an AI website builder for one-page sites. Describe a page, edit it with follow-up prompts, save versions, and publish to `/p/[slug]`.

The app is built to run with **no external keys**. Missing services fall back to local mocks so you can demo the full funnel.

## Quick start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up with the demo form, generate a page, save, and publish.

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Prepare SQLite/Postgres, push schema, start Next.js |
| `pnpm build` | Production build |
| `pnpm test` | Unit tests for parser, safety, and cost |
| `pnpm ai-users` | Simulate personas through signup → generate → save → publish |
| `pnpm screenshots` | Capture landing, editor, and dashboard at 1440 and 375 |

## Environment variables

Copy `.env.example` to `.env.local`. Every variable is listed there with where to get it.

### Database

- Empty `DATABASE_URL` → SQLite at `prisma/dev.db`
- `postgresql://…` → Postgres

`scripts/prepare-db.mjs` switches the Prisma provider automatically.

### Clerk (auth, orgs, billing)

1. Create an app at [dashboard.clerk.com](https://dashboard.clerk.com).
2. Copy the publishable and secret keys.
3. Enable Organizations (membership optional).
4. Enable Billing and create a user plan with key `pro`.

Without Clerk keys, `/sign-in` and `/sign-up` use a signed demo cookie.

### PostHog

1. Create a project at [app.posthog.com](https://app.posthog.com).
2. Set `NEXT_PUBLIC_POSTHOG_KEY` and host.
3. Optional: create flag `free-ai-allowance` with a numeric payload, experiment `landing-hero` with `control` and `workshop`, and a survey after generate.

Without a key, events are stored in the local `AnalyticsEvent` table.

### LLM

Default target is Gemini’s OpenAI-compatible API:

```
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
LLM_MODEL=gemini-2.5-flash
LLM_API_KEY=...   # https://aistudio.google.com/apikey
```

Any OpenAI-compatible provider works. Without `LLM_API_KEY`, Folio uses a deterministic mock generator.

Token prices default to $0.30 / $2.50 per million tokens and can be overridden.

## Deploy (Vercel)

1. Push this private repo and import it in Vercel.
2. Set the env vars from `.env.example`. Production needs Postgres, not SQLite.
3. Build command: `pnpm build`. Install: `pnpm install`.
4. Add Clerk, PostHog, and LLM keys. Set `NEXT_PUBLIC_APP_URL` to the production origin.

`vercel.json` is included. Do not use the local SQLite file on Vercel.

## Safety

Generated HTML is parsed, sanitized, and previewed in a sandboxed iframe. Prompts are length-checked and scanned for injection phrases. AI routes are rate-limited and plan-gated.

## Project docs

- `PLAN.md` — build order
- `ARCHITECTURE.md` — adapters, data model, request flow
- `DESIGN.md` — Pressroom visual system
