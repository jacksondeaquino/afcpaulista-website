import { useTranslation } from 'react-i18next'
import { Award } from 'lucide-react'

const sponsors = [
  { name: 'Allan Global Soccer Management', src: '/images/galeria/patroc-allan.jpg' },
  { name: 'One SP Tintas e Efeitos Decorativos', src: '/images/galeria/patroc-onesp.jpg' },
  { name: 'FFF Inc', src: '/images/galeria/patroc-fff.jpg' },
]

export default function Patrocinadores() {
  const { t } = useTranslation()
  return (
    <section className="w-full bg-[#0A0A0A] py-12 border-t border-b border-white/[0.04]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 flex-shrink-0">
            <Award className="text-[#D4A017]" size={18} />
            <span className="font-body text-xs uppercase tracking-[0.15em] text-white/50">
              {t('patrocinadores.label', 'Patrocinadores')}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            {sponsors.map((s) => (
              <div
                key={s.name}
                className="group relative h-16 w-auto flex items-center justify-center px-4 py-2 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:border-[#D4A017]/30 transition-all duration-300"
              >
                <img
                  src={s.src}
                  alt={s.name}
                  className="h-14 w-auto object-contain opacity-90 group-hover:opacity-100 transition-opacity duration-300"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
