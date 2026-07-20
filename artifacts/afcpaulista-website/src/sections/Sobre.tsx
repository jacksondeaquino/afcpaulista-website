import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Target, Heart, Users, Star, Shield, TrendingUp } from 'lucide-react'
import {
  useScrollTriggerRefresh,
  revealInViewportOnMount,
  killScrollTriggersFor,
} from '../hooks/useScrollTriggerRefresh'

gsap.registerPlugin(ScrollTrigger)

export default function Sobre() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useScrollTriggerRefresh(sectionRef)

  const pilares = [
    { icon: Target, key: 'disciplina' },
    { icon: Heart, key: 'respeito' },
    { icon: Users, key: 'equipe' },
    { icon: TrendingUp, key: 'desenvolvimento' },
    { icon: Star, key: 'sonhos' },
    { icon: Shield, key: 'humana' },
  ]

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const showAll = () => {
      section.querySelectorAll<HTMLElement>('.pilar-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }

    let ctx: gsap.Context | null = null
    let disposeObserver: () => void = () => {}
    try {
      ctx = gsap.context(() => {
        const cards = Array.from(section.querySelectorAll<HTMLElement>('.pilar-card'))

        cards.forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 50 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              delay: i * 0.1,
              ease: 'power3.out',
              scrollTrigger: { trigger: card, start: 'top 95%', once: true },
            }
          )
        })

        disposeObserver = revealInViewportOnMount(cards, (el) => {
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
      id="sobre"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32 stripe-pattern"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {[
            { value: '120', label: t('sobre.stat1') },
            { value: '11', label: t('sobre.stat2') },
            { value: '3', label: t('sobre.stat3') },
            { value: '2024', label: t('sobre.stat4') },
          ].map((stat) => (
            <div key={stat.label} className="text-center p-6 rounded-xl shield-bg">
              <div className="font-display text-3xl md:text-4xl text-gold-gradient">
                {stat.value}
              </div>
              <div className="font-body text-xs uppercase tracking-[0.1em] text-white/50 mt-2">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pilares.map((pilar) => {
            const Icon = pilar.icon
            return (
              <div
                key={pilar.key}
                className="pilar-card group p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/40 hover:bg-white/[0.04] transition-all duration-500 card-hover"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#D4A017]/20 to-[#B8860B]/10 flex items-center justify-center mb-5 group-hover:from-[#D4A017]/30 group-hover:to-[#B8860B]/20 transition-all">
                  <Icon className="text-[#D4A017]" size={26} />
                </div>
                <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-3">
                  {t(`sobre.pilares.${pilar.key}.title`)}
                </h3>
                <p className="font-body text-sm text-white/50 leading-relaxed">
                  {t(`sobre.pilares.${pilar.key}.desc`)}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mt-16 p-8 md:p-12 rounded-2xl bg-gradient-to-r from-[#D4A017]/10 via-[#D4A017]/5 to-transparent border border-[#D4A017]/20">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-16 h-16 rounded-full bg-[#D4A017]/20 flex items-center justify-center flex-shrink-0">
              <Target className="text-[#D4A017]" size={28} />
            </div>
            <div>
              <h3 className="font-display text-2xl uppercase tracking-[0.04em] text-white mb-3">
                {t('sobre.missao.title')}
              </h3>
              <p className="font-body text-base text-white/70 leading-relaxed">
                {t('sobre.missao.text')}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
