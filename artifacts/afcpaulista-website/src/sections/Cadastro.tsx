import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { User, Users, Home, Shirt, FileText, ChevronDown, Check } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

type FormType = 'escolinha' | 'categoria' | 'alojamento' | ''

interface FormData {
  tipo: FormType
  nomeAtleta: string
  dataNascimento: string
  nomeResponsavel: string
  telefone: string
  email: string
  endereco: string
  cidade: string
  categoria: string
  posicao: string
  experiencia: string
  mensalidade: string
  observacoes: string
}

const initialForm: FormData = {
  tipo: '',
  nomeAtleta: '',
  dataNascimento: '',
  nomeResponsavel: '',
  telefone: '',
  email: '',
  endereco: '',
  cidade: '',
  categoria: '',
  posicao: '',
  experiencia: '',
  mensalidade: '',
  observacoes: '',
}

const categoriasEscolinha = [
  'Sub 7',
  'Sub 8',
  'Sub 9',
  'Sub 10',
  'Sub 11',
  'Sub 12',
  'Sub 13',
  'Sub 14',
]
const categoriasBase = ['Sub 15', 'Sub 17', 'Sub 20']

export default function Cadastro() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormData>(initialForm)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.cad-title, .cad-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.cad-title',
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.cad-title', start: 'top 95%', once: true },
          }
        )
        gsap.utils.toArray<HTMLElement>('.cad-card').forEach((card, i) => {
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

  const updateField = (field: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))
  const handleTipoSelect = (tipo: FormType) => {
    updateField('tipo', tipo)
    setStep(2)
  }
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }
  const resetForm = () => {
    setForm(initialForm)
    setStep(1)
    setSubmitted(false)
  }

  const planosEscolinha = t('cadastro.planos_escolinha', { returnObjects: true }) as {
    label: string
    value: string
  }[]
  const planosCategoria = t('cadastro.planos_categoria', { returnObjects: true }) as {
    label: string
    value: string
  }[]
  const planosAlojamento = t('cadastro.planos_alojamento', { returnObjects: true }) as {
    label: string
    value: string
  }[]
  const posicoes = t('cadastro.posicoes', { returnObjects: true }) as string[]

  const planosMap: Record<string, { label: string; value: string }[]> = {
    escolinha: planosEscolinha,
    categoria: planosCategoria,
    alojamento: planosAlojamento,
  }

  if (submitted) {
    return (
      <section
        id="cadastro"
        className="relative w-full bg-[#0A0A0A] py-24 md:py-32 min-h-screen flex items-center"
      >
        <div className="max-w-[640px] mx-auto px-6 text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <Check className="text-green-400" size={40} />
          </div>
          <h2 className="font-display text-4xl text-white uppercase mb-4">
            {t('cadastro.sucesso.title')}
          </h2>
          <p className="font-body text-white/60 mb-4">{t('cadastro.sucesso.text')}</p>
          <p className="font-body text-[#D4A017] mb-4">{t('cadastro.sucesso.whatsapp')}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
            <a
              href="https://api.whatsapp.com/send?phone=5511947408876&text=Quero%20fazer%20o%20pagamento%20da%20inscrição%20AFC%20Paulista"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 font-body text-sm uppercase tracking-[0.06em] bg-green-500/10 border border-green-500/30 text-green-400 px-6 py-3 rounded-full hover:bg-green-500/20 transition-colors"
            >
              <svg
                width="16"
                height="16"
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
              {t('cadastro.sucesso.pagar')}
            </a>
            <button
              onClick={resetForm}
              className="btn-gold font-body text-sm uppercase tracking-[0.06em] px-8 py-3 rounded-full"
            >
              {t('cadastro.sucesso.novo')}
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="cadastro" ref={sectionRef} className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      <div className="max-w-[800px] mx-auto px-6 md:px-12 pt-8">
        <div className="flex items-center justify-center gap-4 mb-12">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-4">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-display text-sm ${step >= s ? 'bg-[#D4A017] text-black' : 'bg-white/10 text-white/40'}`}
              >
                {s}
              </div>
              {s < 3 && (
                <div className={`w-16 h-[2px] ${step > s ? 'bg-[#D4A017]' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div>
            <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white text-center mb-8">
              {t('cadastro.step1')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  tipo: 'escolinha' as FormType,
                  icon: Users,
                  title: t('cadastro.tipo_escolinha'),
                  sub: t('cadastro.tipo_escolinha_sub'),
                  extra: t('cadastro.tipo_escolinha_kit'),
                  preco: t('cadastro.tipo_escolinha_preco'),
                },
                {
                  tipo: 'categoria' as FormType,
                  icon: Shirt,
                  title: t('cadastro.tipo_categoria'),
                  sub: t('cadastro.tipo_categoria_sub'),
                  extra: t('cadastro.tipo_categoria_preco_sem'),
                  preco: t('cadastro.tipo_categoria_preco'),
                },
                {
                  tipo: 'alojamento' as FormType,
                  icon: Home,
                  title: t('cadastro.tipo_alojamento'),
                  sub: t('cadastro.tipo_alojamento_sub'),
                  extra: t('cadastro.tipo_alojamento_range'),
                  preco: t('cadastro.tipo_alojamento_preco'),
                },
              ].map((item) => (
                <button
                  key={item.tipo}
                  onClick={() => handleTipoSelect(item.tipo)}
                  className="cad-card p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-[#D4A017]/40 hover:bg-white/[0.04] transition-all text-center group"
                >
                  <div className="w-14 h-14 rounded-xl bg-[#D4A017]/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-[#D4A017]/20 transition-colors">
                    <item.icon className="text-[#D4A017]" size={26} />
                  </div>
                  <h4 className="font-display text-lg uppercase text-white mb-2">{item.title}</h4>
                  <p className="font-body text-xs text-white/50">{item.sub}</p>
                  <p className="font-body text-[10px] text-white/40 mt-1">{item.extra}</p>
                  <p className="font-body text-sm text-[#D4A017] mt-1">{item.preco}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step >= 2 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <span className="font-body text-xs uppercase tracking-[0.1em] text-[#D4A017] px-4 py-2 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/20">
                {form.tipo === 'escolinha'
                  ? t('cadastro.form_tipo_badge.escolinha')
                  : form.tipo === 'categoria'
                    ? t('cadastro.form_tipo_badge.categoria')
                    : t('cadastro.form_tipo_badge.alojamento')}
              </span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="font-body text-xs text-white/40 hover:text-[#D4A017] transition-colors"
              >
                {t('cadastro.cancelar')}
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
              <h4 className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                <User size={16} /> {t('cadastro.dados_atleta')}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.nome_atleta')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nomeAtleta}
                    onChange={(e) => updateField('nomeAtleta', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('cadastro.nome_atleta_ph')}
                  />
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.data_nasc')} *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dataNascimento}
                    onChange={(e) => updateField('dataNascimento', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
              <h4 className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                <Users size={16} /> {t('cadastro.dados_resp')}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.nome_resp')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nomeResponsavel}
                    onChange={(e) => updateField('nomeResponsavel', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('cadastro.nome_resp_ph')}
                  />
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.telefone')} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.telefone}
                    onChange={(e) => updateField('telefone', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('cadastro.telefone_ph')}
                  />
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.email')}
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('cadastro.email_ph')}
                  />
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.cidade')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.cidade}
                    onChange={(e) => updateField('cidade', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('cadastro.cidade_ph')}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.endereco')}
                  </label>
                  <input
                    type="text"
                    value={form.endereco}
                    onChange={(e) => updateField('endereco', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('cadastro.endereco_ph')}
                  />
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
              <h4 className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                <Shirt size={16} /> {t('cadastro.dados_futebol')}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.categoria')} *
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={form.categoria}
                      onChange={(e) => updateField('categoria', e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none appearance-none"
                    >
                      <option value="" className="bg-[#1A1A1A]">
                        {t('cadastro.categoria_sel')}
                      </option>
                      {form.tipo === 'escolinha' &&
                        categoriasEscolinha.map((c) => (
                          <option key={c} value={c} className="bg-[#1A1A1A]">
                            {c}
                          </option>
                        ))}
                      {form.tipo === 'categoria' &&
                        categoriasBase.map((c) => (
                          <option key={c} value={c} className="bg-[#1A1A1A]">
                            {c}
                          </option>
                        ))}
                      {form.tipo === 'alojamento' &&
                        [...categoriasEscolinha, ...categoriasBase].map((c) => (
                          <option key={c} value={c} className="bg-[#1A1A1A]">
                            {c}
                          </option>
                        ))}
                    </select>
                    <ChevronDown
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
                      size={16}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.posicao')}
                  </label>
                  <div className="relative">
                    <select
                      value={form.posicao}
                      onChange={(e) => updateField('posicao', e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none appearance-none"
                    >
                      <option value="" className="bg-[#1A1A1A]">
                        {t('cadastro.posicao_sel')}
                      </option>
                      {posicoes.map((p) => (
                        <option key={p} value={p} className="bg-[#1A1A1A]">
                          {p}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
                      size={16}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.plano')} *
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={form.mensalidade}
                      onChange={(e) => updateField('mensalidade', e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none appearance-none"
                    >
                      <option value="" className="bg-[#1A1A1A]">
                        {t('cadastro.plano_sel')}
                      </option>
                      {form.tipo &&
                        planosMap[form.tipo]?.map((p) => (
                          <option key={p.value} value={p.value} className="bg-[#1A1A1A]">
                            {p.label}
                          </option>
                        ))}
                    </select>
                    <ChevronDown
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
                      size={16}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-2 block">
                    {t('cadastro.experiencia')}
                  </label>
                  <input
                    type="text"
                    value={form.experiencia}
                    onChange={(e) => updateField('experiencia', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('cadastro.experiencia_ph')}
                  />
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
              <h4 className="font-display text-sm uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                <FileText size={16} /> {t('cadastro.observacoes')}
              </h4>
              <textarea
                value={form.observacoes}
                onChange={(e) => updateField('observacoes', e.target.value)}
                rows={4}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none resize-none"
                placeholder={t('cadastro.observacoes_ph')}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                type="submit"
                className="btn-gold font-body text-sm uppercase tracking-[0.06em] px-8 py-4 rounded-full flex-1"
              >
                {t('cadastro.submit')}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="font-body text-sm uppercase tracking-[0.06em] border border-white/20 text-white/60 px-8 py-4 rounded-full hover:border-white/40 transition-all"
              >
                {t('cadastro.cancelar')}
              </button>
            </div>
            <p className="text-center font-body text-xs text-white/30">
              {t('cadastro.obrigatorio')}
            </p>
          </form>
        )}
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
