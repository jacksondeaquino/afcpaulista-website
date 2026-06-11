import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  SEO_ROUTES,
  DEFAULT_SITE_URL,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  HREFLANG,
  OG_LOCALE,
  joinUrl,
  type Lang,
} from './routes'

const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined) ?? DEFAULT_SITE_URL
).replace(/\/$/, '')

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`
  let el = document.head.querySelector<HTMLLinkElement>(selector)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    if (hreflang) el.setAttribute('hreflang', hreflang)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Keeps the document <head> metadata in sync with the current route and
 * language. Static per-route metadata is also baked in at build time (for
 * no-JS crawlers / social scrapers); this component updates the same tags in
 * place during client-side navigation and language changes, so there are no
 * duplicates.
 */
export default function Seo() {
  const { pathname } = useLocation()
  const { t, i18n } = useTranslation()
  const lang = ((i18n.language?.split('-')[0] as Lang) || 'pt') as Lang

  useEffect(() => {
    const route = SEO_ROUTES.find((r) => r.path === pathname) ?? SEO_ROUTES[0]
    const title = t(`seo.${route.key}.title`)
    const description = t(`seo.${route.key}.description`)
    const canonical = joinUrl(SITE_URL, pathname === '/' ? '/' : pathname)
    const ogImage = joinUrl(SITE_URL, DEFAULT_OG_IMAGE)

    document.title = title
    document.documentElement.lang = HREFLANG[lang] ?? 'pt-BR'

    upsertMeta('name', 'description', description)
    upsertMeta('name', 'robots', 'index, follow')
    upsertLink('canonical', canonical)

    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:site_name', SITE_NAME)
    upsertMeta('property', 'og:locale', OG_LOCALE[lang] ?? 'pt_BR')
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', canonical)
    upsertMeta('property', 'og:image', ogImage)

    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', ogImage)

    upsertLink('alternate', canonical, 'pt-BR')
    upsertLink('alternate', `${canonical}?lng=en`, 'en')
    upsertLink('alternate', `${canonical}?lng=es`, 'es')
    upsertLink('alternate', canonical, 'x-default')
  }, [pathname, lang, t, i18n.language])

  return null
}
