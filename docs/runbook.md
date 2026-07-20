# AFC Paulista — Self-Hosting Runbook

This runbook explains how to run the AFC Paulista site **off Replit**, on any
single Linux host with Docker. It covers a readiness checklist, building and
running the containers, initializing the database, verifying health, TLS, and
day-to-day operations.

Everything runs behind **one entry point** (a Caddy edge) that reproduces the
path routing Replit's proxy provides today:

```
                         ┌──────────────────────────────┐
   Internet  ──:80/:443──►        edge (Caddy)          │
                         │  /        -> website (nginx)  │
                         │  /api,/api/* -> api-server    │
                         │  /mobile/*   -> mobile server │
                         └───────────────┬──────────────┘
                                         │
                              ┌──────────┴───────────┐
                              │      postgres        │  ◄── migrate (one-shot)
                              └──────────────────────┘
```

---

## 1. Readiness checklist

### Services to run

| Service     | What it is                          | Build command                                        | Run command                                  | Container port |
| ----------- | ----------------------------------- | ---------------------------------------------------- | -------------------------------------------- | -------------- |
| postgres    | PostgreSQL 16 database              | _(official image)_                                   | _(official image)_                           | 5432           |
| migrate     | One-shot Drizzle schema push        | `pnpm install`                                       | `pnpm --filter @workspace/db run push`       | —              |
| api-server  | Express 5 API (esbuild bundle)      | `pnpm --filter @workspace/api-server run build`      | `node --enable-source-maps dist/index.mjs`   | 8080           |
| website     | Vite/React static SPA (served by nginx) | `pnpm --filter @workspace/afcpaulista-website run build` | nginx serves `dist/public`               | 80             |
| mobile      | Expo **web** export + Node server   | `pnpm --filter @workspace/afcpaulista-mobile run build`  | `node server/serve.js`                   | 26157          |
| edge        | Caddy reverse proxy / TLS           | _(official image)_                                   | _(official image)_                           | 80 / 443       |

> The `mockup-sandbox` artifact is an internal design tool and is **not** part of
> the production site, so it is intentionally excluded from this deployment.

### Path routing to reproduce

Paths are **not** rewritten by the edge — each service handles its own prefix:

| Public path     | Routed to          | Notes                                            |
| --------------- | ------------------ | ------------------------------------------------ |
| `/`             | website (nginx)    | SPA fallback to prerendered HTML / `index.html`  |
| `/api`, `/api/*`| api-server :8080   | API expects the `/api` prefix                    |
| `/mobile/*`     | mobile :26157      | `serve.js` strips `BASE_PATH` itself             |

### Environment variables

**Build-time** (passed as Docker build args / `ENV` — baked into the images):

| Variable             | Service  | Required | Purpose                                                                 |
| -------------------- | -------- | -------- | ----------------------------------------------------------------------- |
| `BASE_PATH`          | website  | no (`/`) | Vite base path.                                                         |
| `SITE_URL`           | website  | no       | Canonical origin for SEO tags, sitemap, prerendered HTML.              |
| `VITE_SITE_URL`      | website  | no       | Same value; inlined into the client bundle (`Seo.tsx`). Set from `SITE_URL`. |
| `PORT`               | website  | yes      | Required by `vite.config.ts` even for `build` (set to `21038` in image).|
| `EXPO_PUBLIC_DOMAIN` | mobile   | **yes**  | Public hostname (no protocol) baked into the bundle → `https://<domain>/api`. |
| `BASE_PATH`          | mobile   | no (`/mobile`) | Path prefix baked into bundle/manifest URLs.                      |

**Runtime** (set by `docker-compose.yml` from `.env`):

| Variable        | Service     | Required | Purpose                                                          |
| --------------- | ----------- | -------- | ---------------------------------------------------------------- |
| `DATABASE_URL`  | api, migrate| **yes**  | Postgres connection string (host = `postgres`).                  |
| `PORT`          | api, mobile | **yes**  | Listen port (`8080` api, `26157` mobile).                        |
| `NODE_ENV`      | api         | no       | `production` (disables pretty logging).                          |
| `LOG_LEVEL`     | api         | no       | pino level, defaults to `info`.                                  |
| `BASE_PATH`     | mobile      | **yes**  | Must match the build value (`/mobile`) so the server strips it.  |
| `PUBLIC_DOMAIN` | api         | no       | Public hostname; used to build the Mercado Pago webhook `notification_url`. |
| `STAFF_API_TOKEN` | api       | **yes**  | Bearer token for the staff panel (`GET /api/tryouts`).           |
| `MERCADO_PAGO_ACCESS_TOKEN` | api | **yes** | Mercado Pago access token; generates payment links and verifies webhook payments. |
| `MERCADO_PAGO_WEBHOOK_SECRET` | api | recommended | Webhook signing secret; when set, unsigned/invalid notifications are rejected. |
| `RESEND_API_KEY` | api | recommended | Resend API key; emails the athlete a confirmation when a tryout payment is marked paid. If unset, the email is skipped (warning logged). |
| `TRYOUT_EMAIL_FROM` | api | recommended | From address for the confirmation email (must be Resend-verified). Default `onboarding@resend.dev` only delivers to the Resend account owner. |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | postgres | **yes** | Database bootstrap credentials. |
| `SITE_ADDRESS`  | edge        | no (`:80`)| `:80` for HTTP, or a domain for automatic HTTPS.                |

### Database requirement

- **PostgreSQL 16** (any compatible Postgres works).
- Schema is managed by **Drizzle** (`lib/db`); tables: `registrations`,
  `training_sessions`, `waitlist`.
- Applied with `drizzle-kit push` (the `migrate` service) on first run.

### External dependencies

- **Mercado Pago** (payments): tryout registrations create a hosted checkout
  preference via the REST API, and payment confirmation arrives via webhook at
  `POST /api/tryouts/mercadopago/webhook`. Requires `MERCADO_PAGO_ACCESS_TOKEN`;
  set `MERCADO_PAGO_WEBHOOK_SECRET` and register the webhook URL
  (`https://<PUBLIC_DOMAIN>/api/tryouts/mercadopago/webhook`, event: Payments)
  in the Mercado Pago dashboard.
- **Resend** (transactional email): when the webhook marks a tryout registration
  as paid, the API emails the athlete a confirmation (registration number,
  category, next steps). Requires `RESEND_API_KEY` and a verified sender in
  `TRYOUT_EMAIL_FROM`. Without the key the webhook still works — the email is
  skipped and a warning is logged. No other AI, auth or object-storage
  integrations.
- The WhatsApp contact number is **hardcoded** in the website source
  (`https://api.whatsapp.com/send?phone=...`). To change it, edit the website
  source and rebuild — it is not an environment variable.
- The website loads Google Fonts from `fonts.googleapis.com` at runtime (needs
  outbound internet for visitors; degrades to system fonts otherwise).

---

## 2. Prerequisites

- A Linux host (any provider / VPS — the setup is provider-agnostic).
- **Docker Engine 24+** and the **Docker Compose v2** plugin
  (`docker compose version`).
- Ports **80** and **443** free on the host (or override `HTTP_PORT` / `HTTPS_PORT`).
- For HTTPS: a DNS A/AAAA record pointing your domain at the host.
- ~4 GB RAM recommended (the mobile Expo export is memory-hungry to build).

---

## 3. Configure environment variables

```bash
cp .env.example .env
# then edit .env
```

Fill in at minimum:

- `POSTGRES_PASSWORD` — a strong password.
- `DATABASE_URL` — keep user/password/db in sync with the `POSTGRES_*` values;
  the host part **must** stay `postgres`.
- `PUBLIC_DOMAIN` — your real public hostname (no protocol).
- `SITE_URL` — usually `https://<PUBLIC_DOMAIN>`.
- `SITE_ADDRESS` — `:80` for local/HTTP, or your domain for automatic HTTPS.

`.env` is git-ignored; never commit it.

---

## 4. Build and run

```bash
# Build all images and start the stack in the background.
docker compose up -d --build
```

Startup order is enforced by compose:

1. `postgres` becomes healthy (`pg_isready`).
2. `migrate` runs `drizzle-kit push` and exits successfully.
3. `api-server` starts (waits for both of the above).
4. `website`, `mobile`, and `edge` start.

Watch progress:

```bash
docker compose ps
docker compose logs -f
```

---

## 5. First-run database initialization

The **`migrate`** service applies the schema automatically before the API
starts. On a fresh database this is non-interactive and creates all tables.

To run it manually (e.g. after a schema change):

```bash
docker compose run --rm migrate
```

For an **ambiguous** change (such as a column/table rename) `drizzle-kit push`
may prompt for confirmation; run the command above interactively (without
`-d`) so you can answer the prompt, or generate explicit SQL migrations.

---

## 6. Verify each service is healthy

```bash
# Database
docker compose exec postgres pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"

# API (through the edge — note the path is preserved)
curl -fsS http://localhost/api/healthz        # -> {"status":"ok"}

# Website (HTML through the edge)
curl -fsS http://localhost/ | head

# Mobile landing page through the edge
curl -fsS http://localhost/mobile/ | head
```

If `SITE_ADDRESS` is a domain, use `https://<domain>/...` instead of
`http://localhost/...`.

The `api-server` container also has a built-in Docker `HEALTHCHECK`; check it
with `docker compose ps` (look for `healthy`).

> **Mobile note:** the exported bundle calls `https://<PUBLIC_DOMAIN>/api`, so the
> interactive Expo Go app only works once the site is reachable over HTTPS at
> your real domain. The landing page itself renders regardless.

---

## 7. TLS / domain

Caddy handles TLS automatically. To enable HTTPS:

1. Point DNS for your domain at the host.
2. In `.env`, set `SITE_ADDRESS=your-domain.com` (and typically
   `PUBLIC_DOMAIN=your-domain.com`, `SITE_URL=https://your-domain.com`).
3. `docker compose up -d --build` (rebuild so the mobile bundle and website SEO
   pick up the new domain).

Caddy obtains and renews Let's Encrypt certificates on its own; certs persist in
the `caddy_data` volume. Ports 80 **and** 443 must be reachable from the
internet for the ACME challenge.

If you terminate TLS at an upstream load balancer instead, leave
`SITE_ADDRESS=:80` and point the LB at the host's `HTTP_PORT`.

---

## 8. Operations

**Logs**

```bash
docker compose logs -f                 # everything
docker compose logs -f api-server      # one service
```

**Restart / stop**

```bash
docker compose restart api-server      # restart one service
docker compose up -d --build           # rebuild + apply changes
docker compose down                    # stop (keeps volumes/data)
docker compose down -v                 # stop AND delete data volumes (destructive)
```

**Database backup**

```bash
docker compose exec -T postgres \
  pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > backup-$(date +%F).sql
```

**Database restore**

```bash
cat backup-YYYY-MM-DD.sql | \
  docker compose exec -T postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
```

Database files live in the `pgdata` Docker volume. Back it up (or the SQL dump
above) regularly; `docker compose down -v` deletes it permanently.

**Updating the app**

```bash
git pull
docker compose up -d --build
# run migrations if the schema changed:
docker compose run --rm migrate
```

---

## 9. Data migration off Replit (documented, not executed here)

To move existing production data from Replit's managed Postgres:

1. Dump from Replit: `pg_dump "$REPLIT_DATABASE_URL" > replit-dump.sql`.
2. Bring up only Postgres on the new host: `docker compose up -d postgres`.
3. Restore: `cat replit-dump.sql | docker compose exec -T postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"`.
4. Then start the rest: `docker compose up -d --build`.

---

## 10. Native mobile binaries (separate concern)

This deployment containerizes only the **mobile web export**. Publishing native
iOS/Android apps to the App Store / Play Store is a **separate distribution
path** (EAS Build / store submission) and is out of scope for self-hosting the
website. The web export is enough for browser-based access to the mobile site.
