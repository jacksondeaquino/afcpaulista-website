import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Home, Utensils, Bed, Wifi } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

export default function Alojamento() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)

  const comodidades = [
    { icon: Bed, key: 'alojamento' },
    { icon: Utensils, key: 'refeicoes' },
    { icon: Wifi, key: 'wifi' },
    { icon: Home, key: 'familiar' },
  ]

  const pacotes = [
    { key: 'essencial', highlighted: false },
    { key: 'performance', highlighted: false },
    { key: 'elite', highlighted: true },
    { key: 'premium', highlighted: true },
  ]

  const semanaCardapio = [
    {
      dia: 'Segunda',
      cafe: 'Pao com manteiga + cafe com leite + fruta',
      almoco: 'Arroz, feijao, frango grelhado, salada',
      lanche: 'Bolacha + suco',
      jantar: 'Macarrao com carne moida + suco',
    },
    {
      dia: 'Terca',
      cafe: 'Cuscuz com cafe + fruta',
      almoco: 'Arroz, feijao, carne de porco ensopada + salada',
      lanche: 'Bolo caseiro + suco',
      jantar: 'Arroz, ovos e legumes refogados',
    },
    {
      dia: 'Quarta',
      cafe: 'Pao com requeijao + cafe + fruta',
      almoco: 'Arroz, feijao, frango a passarinho, batata frita',
      lanche: 'Bolacha + achocolatado',
      jantar: 'Sopa de legumes + pao',
    },
    {
      dia: 'Quinta',
      cafe: 'Mingau de milho + pao + cafe',
      almoco: 'Arroz, feijao, carne de porco assada, couve',
      lanche: 'Fruta + suco',
      jantar: 'Lasanha de frango + suco',
    },
    {
      dia: 'Sexta',
      cafe: 'Pao com margarina + cafe + fruta',
      almoco: 'Arroz, feijao tropeiro, linguica, farofa',
      lanche: 'Bolo + suco',
      jantar: 'Estrogonofe de frango + arroz + batata palha',
    },
    {
      dia: 'Sabado',
      cafe: 'Tapioca + cafe + fruta',
      almoco: 'Arroz, feijao, churrasco misto, farofa, salada',
      lanche: 'Salgado + suco',
      jantar: 'Feijao tropeiro + arroz + ovo + torresmo',
    },
    {
      dia: 'Domingo',
      cafe: 'Pao de queijo + cafe + fruta',
      almoco: 'Feijoada completa + arroz + couve + laranja',
      lanche: 'Paçoca + suco',
      jantar: 'Sopa de frango + legumes + pao',
    },
  ]

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.aloj-title, .aloj-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.aloj-title',
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.aloj-title', start: 'top 95%', once: true },
          }
        )
        gsap.utils.toArray<HTMLElement>('.aloj-card').forEach((card, i) => {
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
      id="alojamento"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="aloj-title text-center mb-10">
          <h3 className="font-display text-2xl uppercase tracking-[0.04em] text-white">
            {t('alojamento.escolha_title1')}{' '}
            <span className="text-gold-gradient">{t('alojamento.escolha_title2')}</span>
          </h3>
          <p className="font-body text-sm text-white/50 mt-2">{t('alojamento.escolha_subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {pacotes.map((p) => {
            const name = t(`alojamento.pacotes.${p.key}.name`)
            const price = t(`alojamento.pacotes.${p.key}.price`)
            const includes = t(`alojamento.pacotes.${p.key}.includes`, {
              returnObjects: true,
            }) as string[]
            const extras = t(`alojamento.pacotes.${p.key}.extras`, {
              returnObjects: true,
            }) as string[]
            const colors =
              p.key === 'essencial'
                ? 'from-white/[0.02] to-transparent border-white/[0.08]'
                : p.key === 'performance'
                  ? 'from-[#D4A017]/10 to-[#B8860B]/5 border-[#D4A017]/30'
                  : p.key === 'elite'
                    ? 'from-[#D4A017]/15 to-[#B8860B]/10 border-[#D4A017]/40'
                    : 'from-purple-500/15 to-purple-900/5 border-purple-500/40'

            return (
              <div
                key={p.key}
                className={`aloj-card p-6 rounded-2xl bg-gradient-to-br ${colors} transition-all duration-500 card-hover ${p.highlighted ? 'md:-mt-2 md:mb-2' : ''}`}
              >
                {p.highlighted && (
                  <span className="inline-block font-body text-[10px] uppercase tracking-[0.1em] bg-[#D4A017] text-black px-2 py-0.5 rounded-full mb-3 font-semibold">
                    {t('alojamento.recomendado')}
                  </span>
                )}
                <h4 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-2">
                  {name}
                </h4>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="font-body text-white/60">R$</span>
                  <span className="font-display text-3xl text-gold-gradient">{price}</span>
                  <span className="font-body text-white/60">,00</span>
                  <span className="font-body text-xs text-white/40 ml-1">
                    {t('alojamento.mes')}
                  </span>
                </div>
                <ul className="space-y-2 mb-4">
                  {includes.map((item: string) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-green-400 text-xs mt-0.5">✓</span>
                      <span className="font-body text-xs text-white/70">{item}</span>
                    </li>
                  ))}
                </ul>
                {extras.length > 0 && (
                  <div className="pt-3 border-t border-white/[0.06]">
                    <p className="font-body text-[10px] uppercase tracking-[0.1em] text-white/30 mb-2">
                      {t('alojamento.nao_incluido')}
                    </p>
                    {extras.map((extra: string) => (
                      <div key={extra} className="flex items-start gap-2">
                        <span className="text-white/20 text-xs mt-0.5">−</span>
                        <span className="font-body text-xs text-white/40">{extra}</span>
                      </div>
                    ))}
                  </div>
                )}
                {extras.length === 0 && (
                  <div className="pt-3 border-t border-white/[0.06]">
                    <p className="font-body text-[10px] uppercase tracking-[0.1em] text-[#D4A017] mb-0">
                      {t('alojamento.completo')}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <div className="aloj-card relative rounded-2xl overflow-hidden">
            <img
              src="/images/alojamento.jpg"
              alt="Alojamento e estrutura para atletas da AFC Paulista"
              className="w-full h-full object-cover min-h-[300px]"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 to-transparent" />
            <div className="absolute bottom-6 left-6">
              <span className="font-body text-xs uppercase tracking-[0.1em] text-[#D4A017]">
                {t('alojamento.label')}
              </span>
              <h3 className="font-display text-xl uppercase text-white mt-1">
                {t('alojamento.escolha_title1')} + {t('alojamento.escolha_title2')}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {comodidades.map((c) => {
              const Icon = c.icon
              return (
                <div
                  key={c.key}
                  className="aloj-card p-5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/30 transition-all"
                >
                  <Icon className="text-[#D4A017] mb-3" size={22} />
                  <h4 className="font-body text-sm font-semibold uppercase tracking-[0.04em] text-white">
                    {t(`alojamento.comodidades.${c.key}.title`)}
                  </h4>
                  <p className="font-body text-xs text-white/50 mt-1">
                    {t(`alojamento.comodidades.${c.key}.desc`)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="aloj-title text-center mb-8">
          <h3 className="font-display text-2xl uppercase tracking-[0.04em] text-white">
            {t('alojamento.cardapio_title1')}{' '}
            <span className="text-gold-gradient">{t('alojamento.cardapio_title2')}</span>
          </h3>
          <p className="font-body text-sm text-white/50 mt-2">
            {t('alojamento.cardapio_subtitle')}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-[#D4A017]/30">
                <th className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] py-4 px-4">
                  {t('alojamento.cardapio_header.dia')}
                </th>
                <th className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] py-4 px-4">
                  {t('alojamento.cardapio_header.cafe')}
                </th>
                <th className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] py-4 px-4">
                  {t('alojamento.cardapio_header.almoco')}
                </th>
                <th className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] py-4 px-4">
                  {t('alojamento.cardapio_header.lanche')}
                </th>
                <th className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] py-4 px-4">
                  {t('alojamento.cardapio_header.jantar')}
                </th>
              </tr>
            </thead>
            <tbody>
              {semanaCardapio.map((row) => (
                <tr
                  key={row.dia}
                  className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="font-body text-sm font-semibold text-white py-4 px-4">
                    {row.dia}
                  </td>
                  <td className="font-body text-xs text-white/60 py-4 px-4">{row.cafe}</td>
                  <td className="font-body text-xs text-white/60 py-4 px-4">{row.almoco}</td>
                  <td className="font-body text-xs text-white/60 py-4 px-4">{row.lanche}</td>
                  <td className="font-body text-xs text-white/60 py-4 px-4">{row.jantar}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-center font-body text-xs text-white/30 mt-4">
          {t('alojamento.cardapio_disclaimer')}
        </p>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
