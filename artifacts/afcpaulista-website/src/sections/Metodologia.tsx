import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Goal, Brain, Activity, BarChart3 } from 'lucide-react'
import {
  useScrollTriggerRefresh,
  revealInViewportOnMount,
  killScrollTriggersFor,
} from '../hooks/useScrollTriggerRefresh'

gsap.registerPlugin(ScrollTrigger)

export default function Metodologia() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useScrollTriggerRefresh(sectionRef)

  const manipItems = [
    { key: 'campo' },
    { key: 'jogadores' },
    { key: 'toques' },
    { key: 'superioridade' },
  ]

  const monitorItems = [
    { key: 'aceleracoes' },
    { key: 'desaceleracoes' },
    { key: 'distancia' },
    { key: 'carga' },
    { key: 'tatico' },
  ]

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const showAll = () => {
      section.querySelectorAll<HTMLElement>('.met-title, .met-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }

    let ctx: gsap.Context | null = null
    let disposeObserver: () => void = () => {}
    try {
      ctx = gsap.context(() => {
        const title = section.querySelector<HTMLElement>('.met-title')
        const cards = Array.from(section.querySelectorAll<HTMLElement>('.met-card'))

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
      id="metodologia"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="met-card p-8 rounded-2xl bg-gradient-to-br from-green-900/20 to-transparent border border-green-500/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Goal className="text-green-400" size={20} />
              </div>
              <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white">
                {t('metodologia.beneficios.title')}
              </h3>
            </div>
            <ul className="space-y-3">
              {(t('metodologia.beneficios.list', { returnObjects: true }) as string[]).map(
                (b: string) => (
                  <li key={b} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-green-400 text-xs">✓</span>
                    </div>
                    <span className="font-body text-sm text-white/70">{b}</span>
                  </li>
                )
              )}
            </ul>
            <div className="mt-6 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <span className="font-body text-xs text-green-400">
                {t('metodologia.beneficios.note')}
              </span>
            </div>
          </div>

          <div className="met-card p-8 rounded-2xl bg-gradient-to-br from-red-900/20 to-transparent border border-red-500/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                <Activity className="text-red-400" size={20} />
              </div>
              <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white">
                {t('metodologia.limitacoes.title')}
              </h3>
            </div>
            <ul className="space-y-3">
              {(t('metodologia.limitacoes.list', { returnObjects: true }) as string[]).map(
                (item: string) => (
                  <li key={item} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-red-400 text-xs">!</span>
                    </div>
                    <span className="font-body text-sm text-white/70">{item}</span>
                  </li>
                )
              )}
            </ul>
            <div className="mt-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <span className="font-body text-xs text-red-400">
                {t('metodologia.limitacoes.note')}
              </span>
            </div>
          </div>

          <div className="met-card p-8 rounded-2xl bg-gradient-to-br from-[#D4A017]/10 to-transparent border border-[#D4A017]/30">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[#D4A017]/20 flex items-center justify-center">
                <Brain className="text-[#D4A017]" size={20} />
              </div>
              <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white">
                {t('metodologia.manipulacao.title')}
              </h3>
            </div>
            <div className="space-y-4">
              {manipItems.map((item) => (
                <div key={item.key} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded bg-[#D4A017]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[#D4A017] text-xs font-bold">⚽</span>
                  </div>
                  <div>
                    <h4 className="font-body text-sm font-semibold text-white">
                      {t(`metodologia.manipulacao.items.${item.key}.title`)}
                    </h4>
                    <p className="font-body text-xs text-white/50">
                      {t(`metodologia.manipulacao.items.${item.key}.desc`)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="met-card p-8 rounded-2xl bg-gradient-to-br from-blue-900/20 to-transparent border border-blue-500/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <BarChart3 className="text-blue-400" size={20} />
              </div>
              <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white">
                {t('metodologia.monitoramento.title')}
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {monitorItems.map((m) => (
                <div
                  key={m.key}
                  className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 text-center"
                >
                  <div className="font-display text-lg text-blue-400">
                    {t(`metodologia.monitoramento.items.${m.key}.value`)}
                  </div>
                  <div className="font-body text-[10px] uppercase tracking-[0.06em] text-white/50 mt-1">
                    {t(`metodologia.monitoramento.items.${m.key}.label`)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="met-card p-8 rounded-2xl bg-gradient-to-r from-[#D4A017]/10 via-transparent to-[#D4A017]/10 border border-[#D4A017]/30 text-center">
          <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white mb-4">
            {t('metodologia.conclusao.title')}
          </h3>
          <p className="font-body text-sm text-white/70 max-w-2xl mx-auto leading-relaxed">
            {t('metodologia.conclusao.text')}
          </p>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
