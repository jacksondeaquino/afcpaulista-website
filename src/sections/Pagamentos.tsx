import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Phone, CheckCircle, ArrowRight, MessageCircle } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const WHATSAPP = '5511947408876'

function WaLink({
  text,
  children,
  className,
}: {
  text: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <a
      href={`https://api.whatsapp.com/send?phone=${WHATSAPP}&text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  )
}

export default function Pagamentos() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.pay-title, .pay-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.pay-title',
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.pay-title', start: 'top 95%', once: true },
          }
        )
        gsap.utils.toArray<HTMLElement>('.pay-card').forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              delay: i * 0.08,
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

  const planos = [
    {
      categoria: 'escolinha',
      itens: [
        {
          label: t('pagamentos.escolinha_geral'),
          valor: t('pagamentos.escolinha_geral_valor'),
          extra: t('pagamentos.escolinha_kit'),
          msg: 'Olá! Quero pagar a mensalidade da Escolinha AFC - Público Geral (R$ 219,00/mês). Meu nome é:',
        },
        {
          label: t('pagamentos.escolinha_morador'),
          valor: t('pagamentos.escolinha_morador_valor'),
          extra: t('pagamentos.escolinha_kit'),
          msg: 'Olá! Quero pagar a mensalidade da Escolinha AFC - Morador BJ Perdões (R$ 169,00/mês). Meu nome é:',
        },
      ],
    },
    {
      categoria: 'categorias',
      itens: [
        {
          label: t('pagamentos.cat_geral'),
          valor: t('pagamentos.cat_geral_valor'),
          extra: 'Sub 15 / 17 / 20',
          msg: 'Olá! Quero pagar a avaliação semanal AFC - Público Geral (R$ 750,00). Meu nome é:',
        },
        {
          label: t('pagamentos.cat_morador'),
          valor: t('pagamentos.cat_morador_valor'),
          extra: 'Sub 15 / 17 / 20 - 50% OFF',
          msg: 'Olá! Quero pagar a avaliação semanal AFC - Morador BJ Perdões (R$ 375,00). Meu nome é:',
        },
      ],
    },
    {
      categoria: 'alojamento',
      itens: [
        {
          label: t('pagamentos.aloj_essencial'),
          valor: t('pagamentos.aloj_essencial_valor'),
          extra: 'Alojamento + 4 refeições',
          msg: 'Olá! Quero pagar o pacote Essencial de Alojamento AFC (R$ 1.100,00/mês). Meu nome é:',
        },
        {
          label: t('pagamentos.aloj_performance'),
          valor: t('pagamentos.aloj_performance_valor'),
          extra: '+ Academia + Nutricionista',
          msg: 'Olá! Quero pagar o pacote Performance de Alojamento AFC (R$ 1.250,00/mês). Meu nome é:',
        },
        {
          label: t('pagamentos.aloj_elite'),
          valor: t('pagamentos.aloj_elite_valor'),
          extra: '+ Natação + Caixa de areia',
          msg: 'Olá! Quero pagar o pacote Elite de Alojamento AFC (R$ 1.500,00/mês). Meu nome é:',
        },
        {
          label: t('pagamentos.aloj_premium'),
          valor: t('pagamentos.aloj_premium_valor'),
          extra: 'Tudo incluso + Fisioterapia',
          msg: 'Olá! Quero pagar o pacote Premium de Alojamento AFC (R$ 1.800,00/mês). Meu nome é:',
        },
      ],
    },
    {
      categoria: 'kit',
      itens: [
        {
          label: 'Kit AFC - ' + t('pagamentos.escolinha_geral'),
          valor: t('pagamentos.kit_geral_valor'),
          extra: '1 Uniforme + Garrafa',
          msg: 'Olá! Quero comprar o Kit AFC Paulista (R$ 179,00). Meu nome é:',
        },
        {
          label: 'Kit AFC - ' + t('pagamentos.escolinha_morador'),
          valor: t('pagamentos.kit_morador_valor'),
          extra: '1 Uniforme + Garrafa (morador)',
          msg: 'Olá! Quero comprar o Kit AFC Paulista - Morador BJ (R$ 129,00). Meu nome é:',
        },
      ],
    },
  ]

  return (
    <section
      id="pagamentos"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32 overflow-hidden"
    >
      <div className="absolute inset-0">
        <div className="absolute top-20 right-20 w-96 h-96 bg-green-500/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-[#D4A017]/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        {/* Como Pagar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16 max-w-3xl mx-auto">
          {[
            {
              icon: CheckCircle,
              title: t('pagamentos.passo1_tit'),
              desc: t('pagamentos.passo1_desc'),
            },
            {
              icon: MessageCircle,
              title: t('pagamentos.passo2_tit'),
              desc: t('pagamentos.passo2_desc'),
            },
            { icon: Phone, title: t('pagamentos.passo3_tit'), desc: t('pagamentos.passo3_desc') },
          ].map((p, i) => (
            <div
              key={i}
              className="pay-card p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#D4A017]/10 flex items-center justify-center mx-auto mb-4">
                <p.icon className="text-[#D4A017]" size={22} />
              </div>
              <h4 className="font-display text-sm uppercase tracking-[0.06em] text-white mb-2">
                {p.title}
              </h4>
              <p className="font-body text-xs text-white/50">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* Planos */}
        <div className="space-y-12">
          {planos.map((grupo) => (
            <div key={grupo.categoria}>
              <div className="flex items-center gap-4 mb-6">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#D4A017]/30 to-transparent" />
                <h3 className="font-display text-xl uppercase tracking-[0.06em] text-[#D4A017] text-center">
                  {t(`pagamentos.${grupo.categoria}_tit`)}
                  <span className="block font-body text-[10px] text-white/40 normal-case tracking-normal">
                    {t(`pagamentos.${grupo.categoria}_sub`, '')}
                  </span>
                </h3>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#D4A017]/30 to-transparent" />
              </div>

              <div
                className={`grid gap-4 ${grupo.categoria === 'alojamento' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2'}`}
              >
                {grupo.itens.map((item) => (
                  <div
                    key={item.label}
                    className="pay-card p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-green-500/30 transition-all group"
                  >
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className="font-body text-white/60">R$</span>
                      <span className="font-display text-3xl text-white group-hover:text-gold-gradient transition-colors">
                        {item.valor.replace(/[^0-9.,]/g, '')}
                      </span>
                    </div>
                    <p className="font-body text-xs text-white/30 mb-1">
                      {item.valor.replace(/[R$0-9.,]/g, '').trim()}
                    </p>
                    <h4 className="font-body text-sm font-semibold uppercase tracking-[0.04em] text-white mb-1">
                      {item.label}
                    </h4>
                    <p className="font-body text-xs text-[#D4A017]/60 mb-4">{item.extra}</p>
                    <WaLink
                      text={item.msg}
                      className="w-full inline-flex items-center justify-center gap-2 font-body text-xs uppercase tracking-[0.06em] bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-2.5 rounded-full hover:bg-green-500/20 transition-colors"
                    >
                      <Phone size={14} /> {t('pagamentos.pagar')}
                    </WaLink>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Dúvidas + Aviso */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="pay-card p-6 rounded-2xl bg-gradient-to-r from-[#D4A017]/10 to-transparent border border-[#D4A017]/20 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#D4A017]/20 flex items-center justify-center flex-shrink-0">
              <Phone className="text-[#D4A017]" size={22} />
            </div>
            <div>
              <p className="font-body text-sm text-white/70">{t('pagamentos.duvidas')}</p>
              <a
                href={`https://api.whatsapp.com/send?phone=${WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-display text-xl text-gold-gradient hover:text-[#FFD700] transition-colors"
              >
                (11) 94740-8876
              </a>
            </div>
          </div>
          <div className="pay-card p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex items-center gap-4">
            <ArrowRight className="text-white/20 flex-shrink-0" size={20} />
            <p className="font-body text-xs text-white/40">{t('pagamentos.aviso')}</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent" />
    </section>
  )
}
