import { useTranslation } from 'react-i18next'

export default function Stats() {
  const { t } = useTranslation()

  const stats = [
    t('stats.escolinha'),
    t('stats.categorias'),
    t('stats.atletas'),
    t('stats.refeicoes'),
    t('stats.abertura'),
    t('stats.local'),
    t('stats.familia'),
  ]

  return (
    <section className="relative w-full bg-[#0A0A0A] py-6 border-y border-[#D4A017]/10">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {stats.map((stat, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base text-white/70 tracking-[0.04em] uppercase">
                {stat}
              </span>
              {i < stats.length - 1 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4A017] hidden sm:inline" />
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
