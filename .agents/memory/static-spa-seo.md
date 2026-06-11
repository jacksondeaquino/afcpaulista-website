---
name: Static Vite SPA SEO on Replit
description: How to make a client-rendered Vite React SPA crawlable + social-previewable when served as static files on Replit.
---

# Making a static Vite React SPA SEO-friendly

Pattern used for the AFC Paulista website (Vite 7, React 19, served `serve=static` with a `/* -> /index.html` rewrite).

## Routing
- Use **BrowserRouter** (basename from `import.meta.env.BASE_URL`), NOT HashRouter. Hash fragments are invisible to crawlers.
- The Replit static host's `/*` SPA rewrite does **not** override files that actually exist, so emitting `dist/public/<route>/index.html` per route is served before the SPA fallback. This is what makes deep links crawlable without SSR.

## Build-time prerender (head-only)
- A Vite plugin (`apply: 'build'`, `closeBundle`) reads the built `index.html`, replaces a `<!-- seo:start -->..<!-- seo:end -->` marker block with per-route meta, and writes `dist/public/<route>/index.html` for each route, plus `sitemap.xml` and `robots.txt`.
- **Why head-only (no body SSR):** many sections call `gsap.registerPlugin(...)` at module scope; full SSR risks crashing the build. Injecting only head tags gets the SEO/social wins without that risk.
- Origin is overridable via `SITE_URL` / `VITE_SITE_URL`, defaulting to the prod domain.

## Runtime head sync
- A single `<Seo/>` rendered in the Layout imperatively **upserts** (matches by name/property/rel+hreflang, updates in place) title/description/canonical/og/twitter/hreflang + `document.documentElement.lang` on route/language change. Upsert (not append) avoids duplicating the static tags from prerender.

## Known limitations (acceptable for pt-first sites; revisit if multilingual previews matter)
- Prerendered static HTML is **single-language** (reads `pt.json`). hreflang alternates use `?lng=en` / `?lng=es`, so no-JS social scrapers on those URLs still see the pt meta. JS-capable clients get correct localized meta via `<Seo/>`.
- URL builder is **not base-path aware** — canonical/sitemap/output paths assume root deployment. Inject `base`/`BASE_PATH` if ever deployed under a subpath.
