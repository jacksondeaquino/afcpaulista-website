import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import pt from './locales/pt.json'
import en from './locales/en.json'
import es from './locales/es.json'

const resources = {
  pt: { translation: pt },
  en: { translation: en },
  es: { translation: es },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'pt',
    supportedLngs: ['pt', 'en', 'es'],
    // Treat region variants (e.g. en-US, pt-BR, es-ES) as their base language.
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    detection: {
      // ?lng=en wins (used by hreflang alternates), then a returning visitor's
      // saved choice, then the browser language; otherwise fall back to pt.
      order: ['querystring', 'localStorage', 'navigator', 'htmlTag'],
      lookupQuerystring: 'lng',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n
