# Folio architecture

## Runtime shape

```
Browser
  Landing / templates / pricing
  Editor (prompt + srcdoc preview)
  Dashboard (projects, usage, cost)
        |
Next.js App Router
  Server Components for pages
  Route handlers for generate, save, publish, billing, analytics
        |
Adapters (real service or local mock)
  Auth        Clerk  |  demo cookie session
  Analytics   PostHog |  in-process event log
  Database    Postgres | SQLite file
  Model       OpenAI-compatible LLM | deterministic mock
  Billing     Clerk Billing | mock plan on the user row
```

Every adapter is chosen at request time from environment variables. Missing keys never crash boot.

## Request flow: generate

1. Auth adapter resolves the current user (and optional org).
2. Rate limiter checks the user/IP window.
3. Usage limiter checks monthly AI actions against the plan (and the `free-ai-allowance` flag when PostHog is live).
4. Prompt guard rejects injection patterns and overlong input.
5. LLM adapter returns raw model text, or the mock generator returns a complete HTML document.
6. Parser extracts HTML from fences, loose markup, or JSON wrappers.
7. Sanitizer strips scripts, handlers, iframes, forms, and dangerous URLs.
8. Cost calculator records tokens × model price in microdollars, displayed to the cent.
9. Analytics records `generate`.
10. Editor preview renders the sanitized document in a sandboxed iframe (`sandbox` without `allow-scripts`).

Follow-up prompts send the current HTML plus the instruction. The model returns a full revised document, which goes through the same parser and sanitizer.

## Data model

- `User` — Clerk id or demo id, email, plan (`free` | `pro`), mock org membership.
- `Organization` — Clerk org id or local team, name, slug.
- `Membership` — user ↔ org, role (`admin` | `member`).
- `Project` — owner user, optional org, title, draft HTML, slug, published flag, published HTML.
- `ProjectVersion` — immutable snapshot on each save.
- `UsageEvent` — user, project, kind (`generate` | `edit`), prompt/completion tokens, cost micros, model, createdAt.
- `AnalyticsEvent` — local fallback log when PostHog is not configured.

Projects created while an org is active belong to that org. Members can edit. Only org admins (or the personal owner) can publish or delete.

## Auth modes

| Keys present | Behavior |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` | Clerk middleware, hosted sign-in/up, organizations, billing `has({ plan: 'pro' })` |
| Missing | `/sign-in` and `/sign-up` set a signed demo cookie. One demo user, optional demo org. Dashboard still requires the cookie. |

## Persistence modes

`scripts/prepare-db.mjs` writes the Prisma datasource provider from `DATABASE_URL`:

- `postgresql://` or `postgres://` → PostgreSQL
- anything else or empty → SQLite at `file:./dev.db`

`prisma db push` runs on `postinstall` and before `dev`/`build` so a fresh clone works.

## AI provider

```
LLM_BASE_URL default https://generativelanguage.googleapis.com/v1beta/openai/
LLM_MODEL    default gemini-2.5-flash
LLM_API_KEY  absent → mock
```

The OpenAI SDK talks to any compatible host. Prices default to $0.30 / $2.50 per million tokens and can be overridden with `LLM_INPUT_PRICE_PER_MILLION` and `LLM_OUTPUT_PRICE_PER_MILLION`.

## Safety

- Allowlist sanitizer (`sanitize-html`) with a tight tag/attribute list.
- Preview iframe is sandboxed; published pages are static HTML with no user scripts.
- Prompt guard: length cap, delimiter wrapping, reject phrases that try to override the system role.
- Rate limit: sliding window in memory (per process). Enough for local demo and a single Vercel instance; document Redis as a later upgrade.
- Usage: Free 10 AI actions / month, Pro 200. Flag payload can override the Free number.

## Publishing

`POST /api/projects/[id]/publish` copies draft HTML to `publishedHtml`, sets a unique slug, and marks the project live. `GET /p/[slug]` serves that snapshot. Draft edits stay private until the next publish.

## Analytics and experiments

Typed event names live in `src/lib/analytics/events.ts`. Client and server helpers share them.

- Flag: `free-ai-allowance` (payload number, default 10).
- Experiment: `landing-hero` with `control` and `workshop` variants. Assignment is sticky via cookie; PostHog decides when configured.
- Survey: after the first successful generate, a one-question survey. PostHog survey when configured, otherwise an in-app card that logs the answer.

## AI users

`scripts/ai-users.ts` drives personas through the HTTP API (and Playwright when a browser is available): sign in as demo users, generate, save, publish, sometimes upgrade. Events are marked `simulated: true`.

## Deploy

Vercel-compatible: `vercel.json`, Node runtime for Prisma, env vars listed in README. SQLite is for local demo only; production must set a Postgres `DATABASE_URL`.
