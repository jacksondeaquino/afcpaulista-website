import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Diamond, Trophy, Medal, Award, Star, Check, MessageCircle } from 'lucide-react'
import WhatsAppLink from '../components/WhatsAppLink'

gsap.registerPlugin(ScrollTrigger)

const cotasIcons = [
  {
    key: 'diamante',
    icon: Diamond,
    color: 'from-purple-500/20 to-purple-900/10',
    border: 'border-purple-500/40',
    ring: 'ring-purple-500/30',
  },
  {
    key: 'ouro',
    icon: Trophy,
    color: 'from-[#D4A017]/20 to-[#B8860B]/10',
    border: 'border-[#D4A017]/40',
    ring: '',
  },
  {
    key: 'prata',
    icon: Medal,
    color: 'from-gray-400/20 to-gray-600/10',
    border: 'border-gray-400/40',
    ring: '',
  },
  {
    key: 'bronze',
    icon: Award,
    color: 'from-orange-600/20 to-orange-800/10',
    border: 'border-orange-600/40',
    ring: '',
  },
  {
    key: 'lata',
    icon: Star,
    color: 'from-blue-400/20 to-blue-600/10',
    border: 'border-blue-400/40',
    ring: '',
  },
]

export default function Patrocinio() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.pat-title, .pat-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.pat-title',
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.pat-title', start: 'top 95%', once: true },
          }
        )
        gsap.utils.toArray<HTMLElement>('.pat-card').forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 40 },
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
    <section
      id="patrocinio"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="pat-card max-w-xl mx-auto mb-8 p-6 rounded-2xl bg-gradient-to-r from-[#D4A017]/10 to-transparent border border-[#D4A017]/30 text-center">
          <p className="font-body text-sm text-white/60">{t('patrocinio.custo.label')}</p>
          <div className="font-display text-4xl text-gold-gradient mt-2">
            {t('patrocinio.custo.valor')}
          </div>
          <p className="font-body text-xs text-white/40 mt-1">{t('patrocinio.custo.sub')}</p>
          <p className="font-body text-xs text-white/30 mt-3">{t('patrocinio.custo.note')}</p>
        </div>

        {/* Botão de pagamento */}
        <div className="text-center mb-12">
          <WhatsAppLink
            text={t('patrocinio.whatsapp_msg')}
            className="btn-gold inline-flex items-center gap-2 font-body text-sm uppercase tracking-[0.06em] px-8 py-4 rounded-full"
            showCopy={false}
          >
            <MessageCircle size={18} />
            {t('patrocinio.cta_pagamento')}
          </WhatsAppLink>
          <p className="font-body text-xs text-white/30 mt-3">{t('patrocinio.cta_sub')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-16">
          {cotasIcons.map((cota) => {
            const Icon = cota.icon
            const features = t(`patrocinio.cotas.${cota.key}.features`, {
              returnObjects: true,
            }) as string[]
            return (
              <div
                key={cota.key}
                className={`pat-card p-6 rounded-2xl bg-gradient-to-br ${cota.color} border ${cota.border} transition-all duration-500 card-hover ${cota.ring ? 'ring-2 ' + cota.ring : ''}`}
              >
                {cota.key === 'diamante' && (
                  <span className="inline-block font-body text-[10px] uppercase tracking-[0.1em] bg-purple-500 text-white px-2 py-0.5 rounded-full mb-3">
                    {t('patrocinio.premium')}
                  </span>
                )}
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4">
                  <Icon size={24} className="text-white/80" />
                </div>
                <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-2">
                  {t(`patrocinio.cotas.${cota.key}.name`)}
                </h3>
                <div className="font-display text-2xl text-gold-gradient mb-4">
                  {t(`patrocinio.cotas.${cota.key}.price`)}
                </div>
                <ul className="space-y-2">
                  {features.map((f: string) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check size={12} className="text-[#D4A017] flex-shrink-0 mt-0.5" />
                      <span className="font-body text-xs text-white/60">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        <div className="pat-title text-center mb-8">
          <h3 className="font-display text-2xl uppercase tracking-[0.04em] text-white">
            {t('patrocinio.beneficios_title')}{' '}
            <span className="text-gold-gradient">{t('patrocinio.beneficios_title2')}</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {(
            t('patrocinio.beneficios', { returnObjects: true }) as { title: string; desc: string }[]
          ).map((b) => (
            <div
              key={b.title}
              className="pat-card p-5 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center hover:border-[#D4A017]/30 transition-all"
            >
              <h4 className="font-body text-sm font-semibold uppercase tracking-[0.04em] text-white mb-2">
                {b.title}
              </h4>
              <p className="font-body text-xs text-white/50">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
