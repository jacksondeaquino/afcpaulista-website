import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import ptLocale from '../i18n/locales/pt.json'
import {
  SEO_ROUTES,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  DEFAULT_SITE_URL,
  joinUrl,
} from './routes'

const SEO_START = '<!-- seo:start -->'
const SEO_END = '<!-- seo:end -->'

type SeoStrings = Record<string, { title: string; description: string }>

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildTags(siteUrl: string, path: string, title: string, description: string): string {
  const canonical = joinUrl(siteUrl, path === '/' ? '/' : path)
  const ogImage = joinUrl(siteUrl, DEFAULT_OG_IMAGE)
  const t = esc(title)
  const d = esc(description)
  const c = esc(canonical)
  const img = esc(ogImage)

  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${c}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:locale:alternate" content="en_US" />`,
    `<meta property="og:locale:alternate" content="es_ES" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${c}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<link rel="alternate" hreflang="pt-BR" href="${c}" />`,
    `<link rel="alternate" hreflang="en" href="${esc(`${canonical}?lng=en`)}" />`,
    `<link rel="alternate" hreflang="es" href="${esc(`${canonical}?lng=es`)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${c}" />`,
  ].join('\n    ')
}

function buildSitemap(siteUrl: string): string {
  const urls = SEO_ROUTES.map((route) => {
    const loc = joinUrl(siteUrl, route.path === '/' ? '/' : route.path)
    const e = esc(loc)
    return [
      '  <url>',
      `    <loc>${e}</loc>`,
      `    <xhtml:link rel="alternate" hreflang="pt-BR" href="${e}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${esc(`${loc}?lng=en`)}" />`,
      `    <xhtml:link rel="alternate" hreflang="es" href="${esc(`${loc}?lng=es`)}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${e}" />`,
      `    <changefreq>${route.changefreq}</changefreq>`,
      `    <priority>${route.priority.toFixed(1)}</priority>`,
      '  </url>',
    ].join('\n')
  }).join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urls,
    '</urlset>',
    '',
  ].join('\n')
}

/**
 * After the SPA bundle is built, bake per-route SEO metadata into static HTML
 * files (one `index.html` per route) and emit sitemap.xml + robots.txt. This
 * lets no-JS crawlers and social scrapers read correct, page-specific metadata
 * even though the app is a client-rendered SPA.
 *
 * The canonical/origin can be overridden at build time with the SITE_URL (or
 * VITE_SITE_URL) environment variable; it defaults to the production domain.
 */
export function seoPrerender(): Plugin {
  let config: ResolvedConfig

  return {
    name: 'afc-seo-prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    closeBundle() {
      const outDir = config.build.outDir
      const indexPath = join(outDir, 'index.html')

      let template: string
      try {
        template = readFileSync(indexPath, 'utf8')
      } catch {
        config.logger.warn('[seo] index.html not found, skipping prerender')
        return
      }

      if (!template.includes(SEO_START) || !template.includes(SEO_END)) {
        config.logger.warn('[seo] markers not found in index.html, skipping prerender')
        return
      }

      const siteUrl = (
        process.env.SITE_URL ??
        process.env.VITE_SITE_URL ??
        DEFAULT_SITE_URL
      ).replace(/\/$/, '')

      const strings = (ptLocale as unknown as { seo: SeoStrings }).seo
      const markerRegex = new RegExp(`${SEO_START}[\\s\\S]*?${SEO_END}`)

      for (const route of SEO_ROUTES) {
        const entry = strings[route.key]
        if (!entry) {
          config.logger.warn(`[seo] missing seo strings for "${route.key}"`)
          continue
        }
        const tags = buildTags(siteUrl, route.path, entry.title, entry.description)
        const html = template.replace(markerRegex, `${SEO_START}\n    ${tags}\n    ${SEO_END}`)
        const dest =
          route.path === '/'
            ? indexPath
            : join(outDir, route.path.replace(/^\//, ''), 'index.html')
        mkdirSync(dirname(dest), { recursive: true })
        writeFileSync(dest, html, 'utf8')
      }

      writeFileSync(join(outDir, 'sitemap.xml'), buildSitemap(siteUrl), 'utf8')
      writeFileSync(
        join(outDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
        'utf8',
      )

      config.logger.info(
        `[seo] prerendered ${SEO_ROUTES.length} routes, sitemap.xml and robots.txt (origin: ${siteUrl})`,
      )
    },
  }
}
