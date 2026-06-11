// Single source of truth for SEO routing data.
// Imported by both the runtime <Seo /> component (browser) and the
// build-time prerender plugin (Node), so it must stay free of any
// environment-specific globals (no process.env / import.meta here).

export const DEFAULT_SITE_URL = 'https://afcpaulista.com.br'
export const SITE_NAME = 'AFC Paulista'
export const DEFAULT_OG_IMAGE = '/opengraph.jpg'

export const SUPPORTED_LANGS = ['pt', 'en', 'es'] as const
export type Lang = (typeof SUPPORTED_LANGS)[number]

// Maps an app language to the canonical hreflang / og:locale codes.
export const HREFLANG: Record<Lang, string> = {
  pt: 'pt-BR',
  en: 'en',
  es: 'es',
}

export const OG_LOCALE: Record<Lang, string> = {
  pt: 'pt_BR',
  en: 'en_US',
  es: 'es_ES',
}

export interface SeoRoute {
  /** Router path (must match the <Route path> in App.tsx). */
  path: string
  /** Key under the `seo` namespace in the locale JSON files. */
  key: string
  priority: number
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
}

export const SEO_ROUTES: SeoRoute[] = [
  { path: '/', key: 'home', priority: 1.0, changefreq: 'weekly' },
  { path: '/escolinha', key: 'escolinha', priority: 0.9, changefreq: 'monthly' },
  { path: '/categorias', key: 'categorias', priority: 0.9, changefreq: 'monthly' },
  { path: '/avaliacao-video', key: 'avaliacao_video', priority: 0.8, changefreq: 'monthly' },
  { path: '/cadastro', key: 'cadastro', priority: 0.8, changefreq: 'monthly' },
  { path: '/comunidade', key: 'comunidade', priority: 0.8, changefreq: 'monthly' },
  { path: '/alojamento', key: 'alojamento', priority: 0.8, changefreq: 'monthly' },
  { path: '/clube', key: 'clube', priority: 0.7, changefreq: 'monthly' },
  { path: '/metodologia', key: 'metodologia', priority: 0.7, changefreq: 'monthly' },
  { path: '/patrocinio', key: 'patrocinio', priority: 0.7, changefreq: 'monthly' },
  { path: '/contato', key: 'contato', priority: 0.7, changefreq: 'monthly' },
  { path: '/pagamentos', key: 'pagamentos', priority: 0.6, changefreq: 'monthly' },
  { path: '/doacoes', key: 'doacoes', priority: 0.6, changefreq: 'monthly' },
  { path: '/galeria', key: 'galeria', priority: 0.6, changefreq: 'monthly' },
  { path: '/reviews', key: 'reviews', priority: 0.6, changefreq: 'monthly' },
  { path: '/privacidade', key: 'privacidade', priority: 0.3, changefreq: 'yearly' },
]

/** Join a site origin with an absolute-from-root path. */
export function joinUrl(siteUrl: string, path: string): string {
  const base = siteUrl.replace(/\/$/, '')
  if (/^https?:\/\//.test(path)) return path
  return base + (path.startsWith('/') ? path : `/${path}`)
}
