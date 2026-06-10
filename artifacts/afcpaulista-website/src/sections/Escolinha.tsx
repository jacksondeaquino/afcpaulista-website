import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check, Gift, Users, Zap, Heart, Star, Shirt, Trophy } from 'lucide-react'
import {
  useScrollTriggerRefresh,
  revealInViewportOnMount,
  killScrollTriggersFor,
} from '../hooks/useScrollTriggerRefresh'

gsap.registerPlugin(ScrollTrigger)

export default function Escolinha() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useScrollTriggerRefresh(sectionRef)

  const beneficios = [
    { icon: Users, key: 'humana' },
    { icon: Zap, key: 'familiar' },
    { icon: Heart, key: 'acompanhamento' },
    { icon: Star, key: 'disciplina' },
    { icon: Check, key: 'preparacao' },
    { icon: Check, key: 'avaliacoes' },
  ]

  const escolinhaFeatures = [
    t('escolinha.features.0'),
    t('escolinha.features.1'),
    t('escolinha.features.2'),
    t('escolinha.features.3'),
  ]

  const escolinhaExtras = [
    { icon: Shirt, name: t('escolinha.uniforme'), desc: t('escolinha.uniforme_desc') },
    { icon: Trophy, name: t('escolinha.campeonatos'), desc: t('escolinha.campeonatos_desc') },
  ]

  const kitPromoInfo = [
    { label: t('escolinha.kit_geral_label'), price: '179', desc: t('escolinha.kit_geral_desc') },
    {
      label: t('escolinha.kit_morador_label'),
      price: '129',
      desc: t('escolinha.kit_morador_desc'),
    },
  ]

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const showAll = () => {
      section.querySelectorAll<HTMLElement>('.esc-title, .esc-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }

    let ctx: gsap.Context | null = null
    let disposeObserver: () => void = () => {}
    try {
      ctx = gsap.context(() => {
        const title = section.querySelector<HTMLElement>('.esc-title')
        const cards = Array.from(section.querySelectorAll<HTMLElement>('.esc-card'))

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
      id="escolinha"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-16">
          <div className="esc-card p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-[#D4A017]/30 transition-all duration-500">
            <div className="font-body text-xs uppercase tracking-[0.15em] text-white/50 mb-4">
              {t('escolinha.geral_label')}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-body text-lg text-white/60">R$</span>
              <span className="font-display text-5xl text-white">{t('escolinha.geral_price')}</span>
              <span className="font-body text-lg text-white/60">,00</span>
              <span className="font-body text-sm text-white/40 ml-1">
                {t('escolinha.geral_period')}
              </span>
            </div>
            <ul className="mt-6 space-y-3">
              {escolinhaFeatures.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <Check size={16} className="text-[#D4A017] flex-shrink-0" />
                  <span className="font-body text-sm text-white/60">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-white/[0.06]">
              <p className="font-body text-[10px] uppercase tracking-[0.1em] text-white/30 mb-2">
                {t('escolinha.not_included')}
              </p>
              {escolinhaExtras.map((extra) => (
                <div key={extra.name} className="flex items-center gap-2 mb-1">
                  <extra.icon size={12} className="text-white/30" />
                  <span className="font-body text-xs text-white/40">
                    {extra.name}: {extra.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="esc-card p-8 rounded-2xl bg-gradient-to-br from-[#D4A017]/20 to-[#B8860B]/5 border border-[#D4A017]/40 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-[#D4A017] text-black font-body text-[10px] uppercase tracking-[0.1em] px-3 py-1 rounded-full font-semibold">
              {t('escolinha.melhor_preco')}
            </div>
            <div className="font-body text-xs uppercase tracking-[0.15em] text-[#D4A017] mb-4">
              {t('escolinha.morador_label')}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-body text-lg text-white/60">R$</span>
              <span className="font-display text-5xl text-gold-gradient">
                {t('escolinha.morador_price')}
              </span>
              <span className="font-body text-lg text-white/60">,00</span>
              <span className="font-body text-sm text-white/40 ml-1">
                {t('escolinha.morador_period')}
              </span>
            </div>
            <p className="font-body text-xs text-white/40 mt-2">{t('escolinha.morador_note')}</p>
            <ul className="mt-6 space-y-3">
              {(t('escolinha.morador_features', { returnObjects: true }) as string[]).map(
                (item: string) => (
                  <li key={item} className="flex items-center gap-3">
                    <Check size={16} className="text-[#D4A017] flex-shrink-0" />
                    <span className="font-body text-sm text-white/70">{item}</span>
                  </li>
                )
              )}
            </ul>
            <div className="mt-4 pt-4 border-t border-white/[0.06]">
              <p className="font-body text-[10px] uppercase tracking-[0.1em] text-white/30 mb-2">
                {t('escolinha.not_included')}
              </p>
              {escolinhaExtras.map((extra) => (
                <div key={extra.name} className="flex items-center gap-2 mb-1">
                  <extra.icon size={12} className="text-white/30" />
                  <span className="font-body text-xs text-white/40">
                    {extra.name}: {extra.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="esc-card p-6 rounded-2xl bg-gradient-to-r from-[#D4A017]/15 to-transparent border border-[#D4A017]/30 max-w-3xl mx-auto mb-16">
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-xl bg-[#D4A017]/20 flex items-center justify-center mx-auto mb-4">
              <Gift className="text-[#D4A017]" size={32} />
            </div>
            <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white">
              {t('escolinha.kit_title')}
            </h3>
            <p className="font-body text-sm text-white/60 mt-1">{t('escolinha.kit_subtitle')}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {kitPromoInfo.map((kit) => (
              <div
                key={kit.label}
                className={`p-4 rounded-xl text-center ${kit.price === '129' ? 'bg-[#D4A017]/10 border border-[#D4A017]/30' : 'bg-white/[0.02] border border-white/[0.06]'}`}
              >
                <div className="font-body text-xs uppercase tracking-[0.1em] text-white/50 mb-1">
                  {kit.label}
                </div>
                <div className="flex items-baseline gap-1 justify-center">
                  <span className="font-body text-white/60">R$</span>
                  <span className="font-display text-3xl text-gold-gradient">{kit.price}</span>
                  <span className="font-body text-white/60">,00</span>
                </div>
                <p className="font-body text-xs text-white/40 mt-1">{kit.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <h3 className="esc-title font-display text-2xl uppercase tracking-[0.04em] text-white text-center mb-8">
          {t('escolinha.beneficios_title')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {beneficios.map((b) => {
            const Icon = b.icon
            return (
              <div
                key={b.key}
                className="esc-card flex items-start gap-4 p-5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/20 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-[#D4A017]/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="text-[#D4A017]" size={18} />
                </div>
                <div>
                  <h4 className="font-body text-sm font-semibold uppercase tracking-[0.04em] text-white">
                    {t(`escolinha.beneficios.${b.key}.title`)}
                  </h4>
                  <p className="font-body text-xs text-white/50 mt-1">
                    {t(`escolinha.beneficios.${b.key}.desc`)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
