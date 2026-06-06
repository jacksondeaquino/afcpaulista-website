import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Dumbbell, Clock, Users, GlassWater, Zap, Heart } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const features = [
  {
    icon: Dumbbell,
    title: 'Equipamentos Premium',
    description:
      'Máquinas de musculação e cardio de última geração. Power racks, esteiras ergométricas, bicicletas spinning e completa linha de pesos livres.',
  },
  {
    icon: GlassWater,
    title: 'Fechamento em Vidro',
    description:
      'Portas e janelas de vidro temperado do chão ao teto, proporcionando luz natural abundante e vista panorâmica para a área de lazer.',
  },
  {
    icon: Clock,
    title: 'Ambiente 24h',
    description:
      'Iluminação LED programável em tons de magenta e ciano cria a atmosfera perfeita para treinos noturnos com energia de academia premium.',
  },
  {
    icon: Users,
    title: 'Múltiplas Zonas',
    description:
      'Área de cardio com vista para a piscina, zona de musculação com espelhos, espaço funcional para CrossFit e área de alongamento com vista verde.',
  },
  {
    icon: Zap,
    title: 'Design Industrial',
    description:
      'Teto com vigas aparentes pintadas de branco, pilastras de concreto preservadas, piso emborrachado profissional e sistema de sonorização premium.',
  },
  {
    icon: Heart,
    title: 'Bem-Estar Integrado',
    description:
      'A academia se integra perfeitamente à área de lazer existente, com acesso direto à piscina e jardim para atividades de recuperação e relaxamento.',
  },
]

export default function About() {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-title',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.about-title', start: 'top 85%' },
        }
      )

      gsap.utils.toArray<HTMLElement>('.feature-card').forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: i * 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: card, start: 'top 90%' },
          }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="estrutura"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32"
    >
      {/* Subtle gradient transition */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#0A0A0A] to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="about-title text-center mb-16 md:mb-20">
          <span className="font-body text-xs tracking-[0.15em] text-[#00E5FF] uppercase">
            O Projeto FitHouse
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-white uppercase mt-4 leading-[1]">
            Sua Nova Academia
            <br />
            <span className="text-[#FF0080] neon-glow-magenta">De Alta Performance</span>
          </h2>
          <p className="font-body text-base text-white/60 mt-6 max-w-2xl mx-auto leading-relaxed">
            Transformamos este galpão industrial em um centro fitness de excelência, com fechamento
            total em vidro, equipamentos profissionais e design que integra perfeitamente o espaço
            com a área de lazer existente.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className="feature-card group relative p-8 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-[#FF0080]/40 hover:bg-white/[0.06] transition-all duration-500"
              >
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-[#FF0080]/10 flex items-center justify-center mb-5 group-hover:bg-[#FF0080]/20 transition-colors duration-300">
                  <Icon className="text-[#FF0080]" size={22} />
                </div>

                {/* Content */}
                <h3 className="font-body text-sm font-semibold uppercase tracking-[0.06em] text-white mb-3">
                  {feature.title}
                </h3>
                <p className="font-body text-sm text-white/50 leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover glow */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#FF0080]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>
            )
          })}
        </div>
      </div>

      {/* Neon line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF0080]/30 to-transparent" />
    </section>
  )
}
