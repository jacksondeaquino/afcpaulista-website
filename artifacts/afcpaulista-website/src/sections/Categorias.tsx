import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Calendar, Users, Star, Award, Clock, MapPin } from 'lucide-react'
import {
  useScrollTriggerRefresh,
  revealInViewportOnMount,
  killScrollTriggersFor,
} from '../hooks/useScrollTriggerRefresh'

gsap.registerPlugin(ScrollTrigger)

export default function Categorias() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useScrollTriggerRefresh(sectionRef)

  const categorias = [
    { name: 'Sub 15', anos: '2010 / 2011', idade: '14-15', icon: Users },
    { name: 'Sub 17', anos: '2008 / 2009', idade: '16-17', icon: Star },
    { name: 'Sub 20', anos: '2005 / 2006 / 2007', idade: '18-20', icon: Award },
  ]

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const showAll = () => {
      section.querySelectorAll<HTMLElement>('.cat-title, .cat-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }

    let ctx: gsap.Context | null = null
    let disposeObserver: () => void = () => {}
    try {
      ctx = gsap.context(() => {
        const title = section.querySelector<HTMLElement>('.cat-title')
        const cards = Array.from(section.querySelectorAll<HTMLElement>('.cat-card'))

        if (title) {
          gsap.fromTo(
            title,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: { trigger: title, start: 'top 95%', once: true },
            }
          )
        }

        cards.forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 40, scale: 0.95 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              delay: i * 0.15,
              ease: 'power3.out',
              scrollTrigger: { trigger: card, start: 'top 95%', once: true },
            }
          )
        })

        const animated = [...(title ? [title] : []), ...cards]
        disposeObserver = revealInViewportOnMount(animated, (el) => {
          killScrollTriggersFor(el)
          el.style.opacity = '1'
          el.style.transform = 'none'
        })
      }, section)
    } catch {
      showAll()
    }

    return () => {
      disposeObserver()
      ctx?.revert()
      showAll()
    }
  }, [])

  return (
    <section
      id="categorias"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="cat-card max-w-2xl mx-auto mb-16 p-8 rounded-2xl bg-gradient-to-r from-[#D4A017]/20 via-[#D4A017]/10 to-transparent border border-[#D4A017]/40 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Calendar className="text-[#D4A017]" size={24} />
            <span className="font-body text-sm uppercase tracking-[0.1em] text-[#D4A017]">
              {t('categorias.abertura_label')}
            </span>
          </div>
          <div className="font-display text-4xl md:text-5xl text-white uppercase">
            {t('categorias.abertura_data')}
          </div>
          <div className="font-display text-2xl text-gold-gradient">
            {t('categorias.abertura_ano')}
          </div>
          <p className="font-body text-sm text-white/60 mt-4">{t('categorias.abertura_text')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {categorias.map((cat) => {
            const Icon = cat.icon
            return (
              <div
                key={cat.name}
                className="cat-card p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-[#D4A017]/40 transition-all duration-500 card-hover text-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#D4A017]/30 to-[#B8860B]/10 flex items-center justify-center mx-auto mb-5">
                  <Icon className="text-[#D4A017]" size={28} />
                </div>
                <h3 className="font-display text-3xl uppercase tracking-[0.04em] text-white mb-2">
                  {cat.name}
                </h3>
                <p className="font-body text-sm text-[#D4A017] mb-1">
                  {t('categorias.nascidos')} {cat.anos}
                </p>
                <p className="font-body text-xs text-white/40">
                  {cat.idade} {t('categorias.anos')}
                </p>
              </div>
            )
          })}
        </div>

        <div className="cat-card grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08]">
            <div className="font-body text-xs uppercase tracking-[0.1em] text-white/50 mb-3">
              {t('categorias.valor_semanal')}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-body text-white/60">R$</span>
              <span className="font-display text-4xl text-white">
                {t('categorias.semanal_price')}
              </span>
              <span className="font-body text-white/60">,00</span>
            </div>
            <p className="font-body text-xs text-white/40 mt-2">{t('categorias.semanal_period')}</p>
            <a
              href="https://api.whatsapp.com/send?phone=5511947408876&text=Quero%20pagar%20a%20avaliação%20semanal%20-%20R$750"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 font-body text-xs uppercase tracking-[0.06em] bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-2 rounded-full hover:bg-green-500/20 transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {t('categorias.pagar_agora')}
            </a>
          </div>
          <div className="p-6 rounded-xl bg-gradient-to-br from-[#D4A017]/20 to-[#B8860B]/5 border border-[#D4A017]/40">
            <div className="font-body text-xs uppercase tracking-[0.1em] text-[#D4A017] mb-3">
              {t('categorias.morador_label')}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-body text-white/60">R$</span>
              <span className="font-display text-4xl text-gold-gradient">
                {t('categorias.morador_price')}
              </span>
              <span className="font-body text-white/60">,00</span>
            </div>
            <p className="font-body text-xs text-white/40 mt-2">{t('categorias.morador_period')}</p>
            <p className="font-body text-[10px] text-white/30 mt-1">
              {t('categorias.morador_note')}
            </p>
            <a
              href="https://api.whatsapp.com/send?phone=5511947408876&text=Quero%20pagar%20a%20avaliação%20semanal%20-%20R$375%20(morador%20BJ%20Perdões)"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 font-body text-xs uppercase tracking-[0.06em] bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-2 rounded-full hover:bg-green-500/20 transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {t('categorias.pagar_agora')}
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-8">
          {[
            { icon: Clock, text: t('categorias.info1') },
            { icon: MapPin, text: t('categorias.info2') },
            { icon: Star, text: t('categorias.info3') },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.text} className="flex items-center gap-2">
                <Icon size={16} className="text-[#D4A017]" />
                <span className="font-body text-sm text-white/60">{item.text}</span>
              </div>
            )
          })}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
