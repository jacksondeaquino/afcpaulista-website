import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const plans = [
  {
    name: 'BASIC',
    price: 'R$89',
    period: '/mês',
    description: 'Acesso essencial para começar',
    features: [
      'Acesso livre 24h',
      'Área de musculação completa',
      'Área de cardio',
      '1 avaliação física/mês',
      'Vestiário com armários',
    ],
    highlighted: false,
    cta: 'Começar Agora',
  },
  {
    name: 'PREMIUM',
    price: 'R$129',
    period: '/mês',
    description: 'O mais completo para resultados',
    features: [
      'Tudo do Basic',
      'Aulas coletivas ilimitadas',
      'Sala de CrossFit',
      '4 aulas particulares/mês',
      'Nutricionista mensal',
      'Acesso à área de spa',
    ],
    highlighted: true,
    badge: 'MAIS POPULAR',
    cta: 'Matricule-se',
  },
  {
    name: 'ELITE',
    price: 'R$199',
    period: '/mês',
    description: 'Experiência VIP completa',
    features: [
      'Tudo do Premium',
      'Personal trainer exclusivo',
      'SPA e recuperação',
      'Acompanhamento nutricional',
      'Concierge fitness 24h',
      'Acesso VIP à piscina',
    ],
    highlighted: false,
    cta: 'Falar com Consultor',
  },
]

export default function Pricing() {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pricing-title',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.pricing-title', start: 'top 85%' },
        }
      )

      gsap.utils.toArray<HTMLElement>('.plan-card').forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 50, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            delay: i * 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: card, start: 'top 90%' },
          }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="planos" ref={sectionRef} className="relative w-full bg-[#F5F5F0] py-24 md:py-32">
      <div className="relative z-10 max-w-[1080px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="pricing-title text-center mb-16">
          <span className="font-body text-xs tracking-[0.15em] text-[#888] uppercase">
            Escolha Seu Plano
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-[#1A1A1A] uppercase mt-4 leading-[1]">
            Invista no
            <br />
            <span className="text-[#FF0080]">Seu Melhor</span>
          </h2>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`plan-card relative p-8 md:p-10 rounded-2xl transition-all duration-500 ${
                plan.highlighted
                  ? 'bg-[#0A0A0A] shadow-[0_20px_60px_rgba(0,0,0,0.3)] md:-mt-4 md:mb-4'
                  : 'bg-white border border-[#E0E0E0]'
              }`}
            >
              {/* Badge */}
              {plan.badge && (
                <span className="inline-block font-body text-[10px] font-semibold tracking-[0.1em] uppercase bg-[#FF0080] text-white px-3 py-1 rounded-full mb-4">
                  {plan.badge}
                </span>
              )}

              {/* Plan name */}
              <h3
                className={`font-display text-2xl uppercase tracking-[0.02em] ${
                  plan.highlighted ? 'text-white' : 'text-[#1A1A1A]'
                }`}
              >
                {plan.name}
              </h3>

              {/* Price */}
              <div className="mt-4 flex items-baseline">
                <span
                  className={`font-body text-4xl font-bold ${
                    plan.highlighted ? 'text-white' : 'text-[#1A1A1A]'
                  }`}
                >
                  {plan.price}
                </span>
                <span
                  className={`font-body text-base ml-1 ${
                    plan.highlighted ? 'text-white/60' : 'text-[#888]'
                  }`}
                >
                  {plan.period}
                </span>
              </div>

              {/* Description */}
              <p
                className={`font-body text-sm mt-2 ${
                  plan.highlighted ? 'text-white/50' : 'text-[#888]'
                }`}
              >
                {plan.description}
              </p>

              {/* Divider */}
              <div
                className={`my-6 h-[1px] ${plan.highlighted ? 'bg-white/10' : 'bg-[#E0E0E0]'}`}
              />

              {/* Features */}
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="text-[#00E5FF] flex-shrink-0 mt-0.5" size={16} />
                    <span
                      className={`font-body text-sm ${
                        plan.highlighted ? 'text-white/70' : 'text-[#666]'
                      }`}
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                className={`w-full mt-8 font-body text-sm uppercase tracking-[0.06em] py-3.5 rounded-full transition-all duration-300 ${
                  plan.highlighted
                    ? 'bg-[#FF0080] text-white hover:bg-[#FF0080]/90'
                    : 'border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
