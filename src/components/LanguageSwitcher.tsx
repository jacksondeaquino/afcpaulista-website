import { useTranslation } from 'react-i18next'

const languages = [
  { code: 'pt', label: 'PT', flag: '🇧🇷' },
  { code: 'en', label: 'EN', flag: '🇺🇸' },
  { code: 'es', label: 'ES', flag: '🇪🇸' },
]

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const currentLang = i18n.language?.split('-')[0] || 'pt'

  return (
    <div className="flex items-center gap-1">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => i18n.changeLanguage(lang.code)}
          className={`font-body text-[11px] font-semibold tracking-wider px-2.5 py-1.5 rounded-full transition-all duration-300 ${
            currentLang === lang.code
              ? 'bg-[#D4A017] text-black'
              : 'bg-white/10 text-white/50 hover:bg-white/20 hover:text-white'
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  )
}
