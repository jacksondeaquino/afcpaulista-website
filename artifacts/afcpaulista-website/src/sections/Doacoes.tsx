import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Heart, Package, Utensils, Truck, Phone, Check } from 'lucide-react'
import WhatsAppLink from '../components/WhatsAppLink'

gsap.registerPlugin(ScrollTrigger)

export default function Doacoes() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.doa-title, .doa-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.doa-title',
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.doa-title', start: 'top 95%', once: true },
          }
        )
        gsap.utils.toArray<HTMLElement>('.doa-card').forEach((card, i) => {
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

  const pacotes = [
    { key: 'bronze', color: 'from-orange-600/20 to-orange-900/5', border: 'border-orange-600/30' },
    { key: 'prata', color: 'from-gray-400/20 to-gray-600/5', border: 'border-gray-400/30' },
    { key: 'ouro', color: 'from-[#D4A017]/20 to-[#B8860B]/5', border: 'border-[#D4A017]/40' },
    {
      key: 'diamante',
      color: 'from-purple-500/20 to-purple-900/5',
      border: 'border-purple-500/40',
    },
    { key: 'heroi', color: 'from-red-500/20 to-red-900/5', border: 'border-red-500/40' },
  ]

  const categoriasDoacao = [
    { icon: Heart, key: 'dinheiro' },
    { icon: Package, key: 'materiais' },
    { icon: Utensils, key: 'comida' },
    { icon: Truck, key: 'transporte' },
  ]

  const impactos = t('doacoes.impactos', { returnObjects: true }) as {
    valor: string
    desc: string
  }[]
  const materiais = t('doacoes.materiais_list.itens', { returnObjects: true }) as string[]

  return (
    <section ref={sectionRef} className="relative w-full bg-[#0A0A0A] pb-24 overflow-hidden">
      {/* Hero */}
      <div className="relative pt-16 pb-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-500/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-[#D4A017]/5 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-[800px] mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/30 mb-6">
            <Heart className="text-red-400" size={14} />
            <span className="font-body text-xs uppercase tracking-[0.15em] text-red-400">
              {t('doacoes.badge')}
            </span>
          </div>
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-red-500/20 to-[#D4A017]/10 border border-red-500/30 flex items-center justify-center mx-auto mb-6">
            <Heart className="text-red-400" size={40} />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl md:text-7xl text-white uppercase leading-[0.95]">
            {t('doacoes.title1')}{' '}
            <span className="text-gold-gradient gold-glow">{t('doacoes.title2')}</span>
          </h1>
          <p className="font-body text-base text-white/60 mt-6 max-w-2xl mx-auto leading-relaxed">
            {t('doacoes.subtitle')}
          </p>
          <div className="mt-8">
            <WhatsAppLink
              text="Olá! Quero fazer uma doação para o AFC Paulista. Como posso ajudar?"
              className="inline-flex items-center gap-2 btn-gold font-body text-sm uppercase tracking-[0.06em] px-8 py-4 rounded-full"
            >
              <Heart size={18} /> {t('doacoes.cta_doar')}
            </WhatsAppLink>
          </div>
        </div>
      </div>

      {/* Categorias de doação */}
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 mb-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl text-white uppercase">
            {t('doacoes.como_titulo')}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categoriasDoacao.map((cat) => {
            const Icon = cat.icon
            return (
              <div
                key={cat.key}
                className="doa-card p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/30 transition-all text-center group"
              >
                <div className="w-14 h-14 rounded-xl bg-[#D4A017]/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-[#D4A017]/20 transition-colors">
                  <Icon className="text-[#D4A017]" size={26} />
                </div>
                <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-2">
                  {t(`doacoes.${cat.key}_tit`)}
                </h3>
                <p className="font-body text-xs text-white/50">{t(`doacoes.${cat.key}_sub`)}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Pacotes mensais */}
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 mb-20">
        <div className="text-center mb-12">
          <span className="font-body text-xs uppercase tracking-[0.2em] text-[#D4A017]">
            {t('doacoes.pacotes_mensais')}
          </span>
          <p className="font-body text-sm text-white/50 mt-3 max-w-xl mx-auto">
            {t('doacoes.pacotes_sub')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {pacotes.map((p) => (
            <div
              key={p.key}
              className={`doa-card p-6 rounded-2xl bg-gradient-to-br ${p.color} border ${p.border} transition-all duration-500 card-hover text-center`}
            >
              <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-2">
                {t(`doacoes.pacote_${p.key}`)}
              </h3>
              <div className="font-display text-3xl text-gold-gradient mb-1">
                {t(`doacoes.pacote_${p.key}_valor`)}
              </div>
              <div className="font-body text-xs text-white/40 mb-4">{t('doacoes.mensal')}</div>
              <p className="font-body text-xs text-white/50 mb-5 min-h-[36px]">
                {t(`doacoes.pacote_${p.key}_desc`)}
              </p>
              <WhatsAppLink
                text={`Olá! Quero fazer uma doação mensal AFC Coração - ${t(`doacoes.pacote_${p.key}`)} (${t(`doacoes.pacote_${p.key}_valor`)}/mês). Meu nome é:`}
                className="w-full inline-flex items-center justify-center gap-2 font-body text-[11px] uppercase tracking-[0.06em] bg-green-500/10 border border-green-500/30 text-green-400 px-3 py-2.5 rounded-full hover:bg-green-500/20 transition-colors"
                showCopy={false}
              >
                <Phone size={12} /> {t('doacoes.doar_agora')}
              </WhatsAppLink>
            </div>
          ))}
        </div>
      </div>

      {/* Impacto */}
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 mb-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl text-white uppercase">
            {t('doacoes.impacto_titulo')}
          </h2>
          <p className="font-body text-sm text-white/50 mt-2">{t('doacoes.impacto_sub')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {impactos.map((imp, i) => (
            <div
              key={i}
              className="doa-card p-5 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center hover:border-[#D4A017]/30 transition-all"
            >
              <div className="font-display text-2xl text-gold-gradient">{imp.valor}</div>
              <p className="font-body text-xs text-white/50 mt-2">{imp.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Materiais + Entrega */}
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Materiais */}
          <div className="doa-card p-8 rounded-2xl bg-gradient-to-br from-[#D4A017]/5 to-transparent border border-[#D4A017]/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[#D4A017]/20 flex items-center justify-center">
                <Package className="text-[#D4A017]" size={20} />
              </div>
              <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white">
                {t('doacoes.materiais_list.titulo')}
              </h3>
            </div>
            <ul className="space-y-2">
              {materiais.map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Check size={14} className="text-[#D4A017] flex-shrink-0" />
                  <span className="font-body text-sm text-white/70">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Entrega */}
          <div className="doa-card p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white mb-3">
              {t('doacoes.entrega_tit')}
            </h3>
            <p className="font-body text-sm text-white/50 mb-6">{t('doacoes.entrega_desc')}</p>
            <WhatsAppLink
              text="Olá! Quero doar materiais/esportivos/comida para o AFC Paulista. Como faço?"
              className="inline-flex items-center gap-2 btn-gold font-body text-sm uppercase tracking-[0.06em] px-6 py-3 rounded-full"
            >
              <Phone size={16} /> {t('doacoes.whatsapp_btn')}
            </WhatsAppLink>
          </div>
        </div>
      </div>

      {/* Transparência */}
      <div className="max-w-[800px] mx-auto px-6 text-center">
        <div className="doa-card p-6 rounded-2xl bg-green-500/5 border border-green-500/20">
          <p className="font-body text-sm text-green-400/80">{t('doacoes.transparencia')}</p>
        </div>
      </div>
    </section>
  )
}
