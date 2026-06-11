import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Heart } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

export default function SobreClube() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current
        ?.querySelectorAll<HTMLElement>('.sobre-texto, .sobre-foto')
        .forEach((el) => {
          el.style.opacity = '1'
          el.style.transform = 'none'
        })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.sobre-texto',
          { opacity: 0, x: -40 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.sobre-texto', start: 'top 95%', once: true },
          }
        )
        gsap.fromTo(
          '.sobre-foto',
          { opacity: 0, x: 40 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            delay: 0.2,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.sobre-foto', start: 'top 95%', once: true },
          }
        )
      }, sectionRef)
    } catch {
      showAll()
    }
    return () => {
      ctx?.revert()
      showAll()
    }
  }, [])

  return (
    <section id="sobre" ref={sectionRef} className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Texto */}
          <div className="sobre-texto">
            <div className="flex items-center gap-2 mb-6">
              <Heart className="text-[#D4A017]" size={18} />
              <span className="font-body text-xs uppercase tracking-[0.2em] text-[#D4A017]">
                {t('sobre.label')}
              </span>
            </div>

            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl uppercase leading-[1.1] mb-8">
              <span className="text-white">{t('sobre.title1')}</span>{' '}
              <span className="text-gold-gradient">{t('sobre.title2')}</span>{' '}
              <span className="text-white">{t('sobre.title3')}</span>{' '}
              <span className="text-gold-gradient">{t('sobre.title4')}</span>
            </h2>

            <div className="font-body text-base md:text-lg text-white/60 leading-[1.8] space-y-4">
              <p>{t('sobre.paragraph1')}</p>
              <p>{t('sobre.paragraph2')}</p>
              <p>{t('sobre.paragraph3')}</p>
            </div>
          </div>

          {/* Foto da Diretoria */}
          <div className="sobre-foto">
            <div className="relative rounded-2xl overflow-hidden border border-[#D4A017]/20 group">
              <img
                src="/images/galeria/diretoria-oficial.png"
                alt="Diretoria AFC Paulista"
                className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="font-display text-lg uppercase tracking-[0.04em] text-white">
                  {t('sobre.diretoria_title')}
                </p>
                <p className="font-body text-sm text-white/60 mt-1">{t('sobre.diretoria_sub')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
