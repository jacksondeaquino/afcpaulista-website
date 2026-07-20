# [Project name]

_Replace the heading above with the project's name, and this line with one sentence describing what this app does for users._

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

- Staff panel at `/equipe/inscricoes` (website) lists tryout registrations. Access requires an individual login (Replit-managed Clerk): staff sign in at `/equipe/entrar` (sign-up at `/equipe/cadastro`) and the server authorizes only Clerk users whose primary email is listed in `STAFF_EMAILS` (comma-separated env var; dev has a placeholder — set real staff emails, and configure it in production before launch). Revoking one person = removing their email from `STAFF_EMAILS`. The legacy shared `STAFF_API_TOKEN` Bearer token is still accepted as a temporary fallback on the staff endpoints (`GET /api/tryouts`, `PATCH /api/tryouts/{id}/payment-status`) and can be removed once all staff use logins. Server-side check lives in `artifacts/api-server/src/middlewares/staffAuth.ts`; Clerk is wired in `app.ts` (proxy + `clerkMiddleware`) and on the website in `src/clerk.tsx`.
- Staff can manually mark a registration as paid (Pix direto, dinheiro, WhatsApp) via `PATCH /api/tryouts/{id}/payment-status` (same staff token). Manual confirmations set `paidManually=true`, never overwrite a webhook-set `paidAt`, trigger the same confirmation email on pending→paid, and can be undone (undo clears `paidAt` only if it was manual). A webhook-confirmed payment clears the manual flag.
- When the webhook transitions a registration to `paid`, the server emails the athlete a payment confirmation (registration number, category, next steps) via the Resend API. Requires `RESEND_API_KEY` (+ optional `TRYOUT_EMAIL_FROM`, a Resend-verified sender; default `onboarding@resend.dev` only delivers to the Resend account owner). Email failures never fail the webhook — they are logged and the payment status still updates. Sent only on the pending→paid transition (idempotent on webhook retries).
- Tryout payments confirm automatically: Mercado Pago calls `POST /api/tryouts/mercadopago/webhook`, the server re-fetches the payment from the Mercado Pago API (never trusts the payload) and sets `paymentStatus` (`pending`/`paid`/`refunded`) + `paidAt` on the registration. The checkout preference includes a `notification_url` derived from `PUBLIC_URL`/`PUBLIC_DOMAIN`/`REPLIT_DOMAINS`. Optional `MERCADO_PAGO_WEBHOOK_SECRET` enables x-signature validation (recommended in production).

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Self-hosting (off Replit)

- `docs/runbook.md` — full deployment runbook + readiness checklist
- `docker-compose.yml` — Postgres + migrate + API + website + mobile + single Caddy edge (`/` → website, `/api` → API, `/mobile` → mobile)
- `docker/` — one Dockerfile per service, the Caddyfile, and the website nginx config
- `.env.example` — copy to `.env` and fill in before `docker compose up`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
