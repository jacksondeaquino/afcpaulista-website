import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useCreateRegistration } from '@workspace/api-client-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  User,
  Users,
  Home,
  Shirt,
  FileText,
  ChevronDown,
  Check,
  MessageCircle,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

type FormType = 'escolinha' | 'categoria' | 'alojamento' | ''

interface FormData {
  tipo: FormType
  nomeAtleta: string
  dataNascimento: string
  nomeResponsavel: string
  telefone: string
  email: string
  cidade: string
  categoria: string
  posicao: string
  mensalidade: string
  experiencia: string
  observacoes: string
}

const initialForm: FormData = {
  tipo: '',
  nomeAtleta: '',
  dataNascimento: '',
  nomeResponsavel: '',
  telefone: '',
  email: '',
  cidade: '',
  categoria: '',
  posicao: '',
  mensalidade: '',
  experiencia: '',
  observacoes: '',
}

const categoriasEscolinha = ['Sub 7', 'Sub 8', 'Sub 9', 'Sub 10', 'Sub 11', 'Sub 12', 'Sub 13', 'Sub 14']
const categoriasBase = ['Sub 15', 'Sub 17', 'Sub 20']

const WHATSAPP = '5511947408876'

export default function Cadastro() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(1)
  const [displayStep, setDisplayStep] = useState(1)
  const [form, setForm] = useState<FormData>(initialForm)
  const submittedRef = useRef(false)
  const createRegistration = useCreateRegistration()

  const directionRef = useRef(1)
  const animatingRef = useRef(false)
  const firstRenderRef = useRef(true)

  const STEP_LABELS = t('cadastro.steps', { returnObjects: true }) as string[]

  // Initial scroll-reveal for the cards (runs once on mount).
  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.cad-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.cad-card').forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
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

  // Slide the newly rendered step content in (skips the very first render).
  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    if (firstRenderRef.current) {
      firstRenderRef.current = false
      return
    }
    const dir = directionRef.current
    const tween = gsap.fromTo(
      el,
      { opacity: 0, x: 36 * dir },
      {
        opacity: 1,
        x: 0,
        duration: 0.32,
        ease: 'power2.out',
        onComplete: () => {
          animatingRef.current = false
        },
        onInterrupt: () => {
          animatingRef.current = false
        },
      }
    )
    return () => {
      tween.kill()
    }
  }, [displayStep])

  // Kill any in-flight transition tween when the component unmounts.
  useEffect(() => {
    return () => {
      const el = contentRef.current
      if (el) gsap.killTweensOf(el)
      animatingRef.current = false
    }
  }, [])

  // Animate the current step out, then swap in the target step.
  const goToStep = (next: number) => {
    if (next === step || animatingRef.current) return
    directionRef.current = next > step ? 1 : -1
    setStep(next)
    const el = contentRef.current
    if (!el) {
      setDisplayStep(next)
      return
    }
    animatingRef.current = true
    gsap.to(el, {
      opacity: 0,
      x: -36 * directionRef.current,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => setDisplayStep(next),
      onInterrupt: () => {
        animatingRef.current = false
      },
    })
  }

  const updateField = (field: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleTipoSelect = (tipo: FormType) => {
    setForm((prev) => ({ ...prev, tipo, categoria: '', mensalidade: '' }))
    goToStep(2)
  }

  const resetForm = () => {
    setForm(initialForm)
    goToStep(1)
    submittedRef.current = false
  }

  // Persist the registration once the parent reaches the confirmation step,
  // so the lead is saved even if they never tap the WhatsApp button.
  useEffect(() => {
    if (step !== 4 || submittedRef.current) return
    submittedRef.current = true
    createRegistration.mutate({
      data: {
        tipo: form.tipo,
        nomeAtleta: form.nomeAtleta,
        dataNascimento: form.dataNascimento,
        nomeResponsavel: form.nomeResponsavel,
        telefone: form.telefone,
        email: form.email || undefined,
        cidade: form.cidade,
        categoria: form.categoria || undefined,
        posicao: form.posicao || undefined,
        mensalidade: form.mensalidade || undefined,
        experiencia: form.experiencia || undefined,
        observacoes: form.observacoes || undefined,
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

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

  const tipoLabel =
    form.tipo === 'escolinha'
      ? t('cadastro.form_tipo_badge.escolinha')
      : form.tipo === 'categoria'
        ? t('cadastro.form_tipo_badge.categoria')
        : t('cadastro.form_tipo_badge.alojamento')

  const planoLabel =
    form.mensalidade && form.tipo
      ? (planosMap[form.tipo]?.find((p) => p.value === form.mensalidade)?.label ?? form.mensalidade)
      : ''

  const whatsappMsg = [
    'Olá! Quero me cadastrar no AFC Paulista.',
    `Tipo: ${tipoLabel}`,
    `Atleta: ${form.nomeAtleta}`,
    form.dataNascimento ? `Nascimento: ${form.dataNascimento}` : '',
    `Responsável: ${form.nomeResponsavel}`,
    `Telefone: ${form.telefone}`,
    form.email ? `E-mail: ${form.email}` : '',
    `Cidade: ${form.cidade}`,
    form.categoria ? `Categoria: ${form.categoria}` : '',
    form.posicao ? `Posição: ${form.posicao}` : '',
    planoLabel ? `Plano: ${planoLabel}` : '',
    form.experiencia ? `Experiência: ${form.experiencia}` : '',
    form.observacoes ? `Observações: ${form.observacoes}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP}&text=${encodeURIComponent(whatsappMsg)}`

  const categoriasForTipo =
    form.tipo === 'escolinha'
      ? categoriasEscolinha
      : form.tipo === 'categoria'
        ? categoriasBase
        : [...categoriasEscolinha, ...categoriasBase]

  const step2Valid =
    !!form.nomeAtleta && !!form.dataNascimento && !!form.nomeResponsavel && !!form.telefone && !!form.cidade
  const step3Valid = !!form.categoria && !!form.mensalidade

  const inputClass =
    'w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none'
  const labelClass = 'font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-1.5 block'

  return (
    <section id="cadastro" ref={sectionRef} className="relative w-full bg-[#0A0A0A] py-20 md:py-28">
      <div className="max-w-[560px] mx-auto px-4 sm:px-6 pt-8">

        {/* ── Progress indicator ── */}
        <div className="mb-10">
          <div className="flex items-start justify-between mb-3">
            {STEP_LABELS.map((label, i) => {
              const s = i + 1
              const isActive = step === s
              const isDone = step > s
              return (
                <div key={s} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-display mb-1.5 transition-all duration-300 ${
                      isDone
                        ? 'bg-[#D4A017] text-black'
                        : isActive
                          ? 'bg-[#D4A017]/15 border-2 border-[#D4A017] text-[#D4A017]'
                          : 'bg-white/[0.05] border border-white/10 text-white/25'
                    }`}
                  >
                    {isDone ? <Check size={13} /> : s}
                  </div>
                  <span
                    className={`font-body text-[9px] sm:text-[10px] uppercase tracking-[0.05em] text-center leading-tight ${
                      isActive ? 'text-[#D4A017]' : isDone ? 'text-white/40' : 'text-white/20'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="relative h-[2px] bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-[#D4A017]/70 to-[#D4A017] rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((step - 1) / (STEP_LABELS.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        <div ref={contentRef} className="will-change-transform">

        {/* ────────────────────────────────────
            STEP 1 — Tipo / Modalidade
        ──────────────────────────────────── */}
        {displayStep === 1 && (
          <div>
            <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white text-center mb-6">
              {t('cadastro.step1')}
            </h3>
            <div className="flex flex-col gap-3">
              {[
                {
                  tipo: 'escolinha' as FormType,
                  icon: Users,
                  title: t('cadastro.tipo_escolinha'),
                  sub: t('cadastro.tipo_escolinha_sub'),
                  preco: t('cadastro.tipo_escolinha_preco'),
                  extra: t('cadastro.tipo_escolinha_kit'),
                },
                {
                  tipo: 'categoria' as FormType,
                  icon: Shirt,
                  title: t('cadastro.tipo_categoria'),
                  sub: t('cadastro.tipo_categoria_sub'),
                  preco: t('cadastro.tipo_categoria_preco'),
                  extra: t('cadastro.tipo_categoria_preco_sem'),
                },
                {
                  tipo: 'alojamento' as FormType,
                  icon: Home,
                  title: t('cadastro.tipo_alojamento'),
                  sub: t('cadastro.tipo_alojamento_sub'),
                  preco: t('cadastro.tipo_alojamento_preco'),
                  extra: t('cadastro.tipo_alojamento_range'),
                },
              ].map((item) => (
                <button
                  key={item.tipo}
                  onClick={() => handleTipoSelect(item.tipo)}
                  className="cad-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-[#D4A017]/50 hover:bg-white/[0.04] active:scale-[0.98] transition-all text-left flex items-center gap-4 group"
                >
                  <div className="w-14 h-14 rounded-xl bg-[#D4A017]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#D4A017]/20 transition-colors">
                    <item.icon className="text-[#D4A017]" size={26} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-base uppercase text-white mb-0.5">{item.title}</h4>
                    <p className="font-body text-xs text-white/50">{item.sub}</p>
                    <p className="font-body text-xs text-[#D4A017] mt-0.5">{item.preco}</p>
                    <p className="font-body text-[10px] text-white/30 mt-0.5">{item.extra}</p>
                  </div>
                  <ChevronRight
                    className="text-white/20 flex-shrink-0 group-hover:text-[#D4A017] transition-colors"
                    size={20}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ────────────────────────────────────
            STEP 2 — Dados Pessoais
        ──────────────────────────────────── */}
        {displayStep === 2 && (
          <div>
            <div className="mb-5">
              <span className="font-body text-xs uppercase tracking-[0.1em] text-[#D4A017] px-3 py-1.5 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/20">
                {tipoLabel}
              </span>
            </div>

            <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-5">
              {t('cadastro.step2_title')}
            </h3>

            <div className="space-y-4">
              <div className="cad-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <h4 className="font-display text-xs uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                  <User size={13} /> {t('cadastro.dados_atleta')}
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>{t('cadastro.nome_atleta')} *</label>
                    <input
                      type="text"
                      value={form.nomeAtleta}
                      onChange={(e) => updateField('nomeAtleta', e.target.value)}
                      className={inputClass}
                      placeholder={t('cadastro.nome_atleta_ph')}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('cadastro.data_nasc')} *</label>
                    <input
                      type="date"
                      value={form.dataNascimento}
                      onChange={(e) => updateField('dataNascimento', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="cad-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <h4 className="font-display text-xs uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                  <Users size={13} /> {t('cadastro.dados_resp')}
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>{t('cadastro.nome_resp')} *</label>
                    <input
                      type="text"
                      value={form.nomeResponsavel}
                      onChange={(e) => updateField('nomeResponsavel', e.target.value)}
                      className={inputClass}
                      placeholder={t('cadastro.nome_resp_ph')}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('cadastro.telefone')} *</label>
                    <input
                      type="tel"
                      value={form.telefone}
                      onChange={(e) => updateField('telefone', e.target.value)}
                      className={inputClass}
                      placeholder={t('cadastro.telefone_ph')}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('cadastro.email')}</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className={inputClass}
                      placeholder={t('cadastro.email_ph')}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('cadastro.cidade')} *</label>
                    <input
                      type="text"
                      value={form.cidade}
                      onChange={(e) => updateField('cidade', e.target.value)}
                      className={inputClass}
                      placeholder={t('cadastro.cidade_ph')}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="flex items-center gap-1.5 font-body text-sm uppercase tracking-[0.06em] border border-white/20 text-white/50 px-5 py-3.5 rounded-full hover:border-white/40 hover:text-white/70 transition-all active:scale-[0.97]"
              >
                <ChevronLeft size={16} /> {t('cadastro.voltar')}
              </button>
              <button
                type="button"
                onClick={() => step2Valid && goToStep(3)}
                disabled={!step2Valid}
                className="flex-1 flex items-center justify-center gap-2 btn-gold font-body text-sm uppercase tracking-[0.06em] px-6 py-3.5 rounded-full disabled:opacity-35 disabled:cursor-not-allowed transition-all active:scale-[0.97]"
              >
                {t('cadastro.proximo')} <ChevronRight size={16} />
              </button>
            </div>
            <p className="text-center font-body text-[11px] text-white/25 mt-3">
              {t('cadastro.obrigatorio')}
            </p>
          </div>
        )}

        {/* ────────────────────────────────────
            STEP 3 — Dados do Futebol
        ──────────────────────────────────── */}
        {displayStep === 3 && (
          <div>
            <div className="mb-5">
              <span className="font-body text-xs uppercase tracking-[0.1em] text-[#D4A017] px-3 py-1.5 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/20">
                {tipoLabel}
              </span>
            </div>

            <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-5">
              {t('cadastro.dados_futebol')}
            </h3>

            <div className="space-y-4">
              <div className="cad-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <h4 className="font-display text-xs uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                  <Shirt size={13} /> {t('cadastro.step3_detalhes')}
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>{t('cadastro.categoria')} *</label>
                    <div className="relative">
                      <select
                        value={form.categoria}
                        onChange={(e) => updateField('categoria', e.target.value)}
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        <option value="" className="bg-[#1A1A1A]">
                          {t('cadastro.categoria_sel')}
                        </option>
                        {categoriasForTipo.map((c) => (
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
                    <label className={labelClass}>{t('cadastro.posicao')}</label>
                    <div className="relative">
                      <select
                        value={form.posicao}
                        onChange={(e) => updateField('posicao', e.target.value)}
                        className={`${inputClass} appearance-none pr-10`}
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
                    <label className={labelClass}>{t('cadastro.plano')} *</label>
                    <div className="relative">
                      <select
                        value={form.mensalidade}
                        onChange={(e) => updateField('mensalidade', e.target.value)}
                        className={`${inputClass} appearance-none pr-10`}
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
                    <label className={labelClass}>{t('cadastro.experiencia')}</label>
                    <input
                      type="text"
                      value={form.experiencia}
                      onChange={(e) => updateField('experiencia', e.target.value)}
                      className={inputClass}
                      placeholder={t('cadastro.experiencia_ph')}
                    />
                  </div>
                </div>
              </div>

              <div className="cad-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <h4 className="font-display text-xs uppercase tracking-[0.06em] text-[#D4A017] mb-4 flex items-center gap-2">
                  <FileText size={13} /> {t('cadastro.observacoes')}
                </h4>
                <textarea
                  value={form.observacoes}
                  onChange={(e) => updateField('observacoes', e.target.value)}
                  rows={3}
                  className={`${inputClass} resize-none`}
                  placeholder={t('cadastro.observacoes_ph')}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="flex items-center gap-1.5 font-body text-sm uppercase tracking-[0.06em] border border-white/20 text-white/50 px-5 py-3.5 rounded-full hover:border-white/40 hover:text-white/70 transition-all active:scale-[0.97]"
              >
                <ChevronLeft size={16} /> {t('cadastro.voltar')}
              </button>
              <button
                type="button"
                onClick={() => step3Valid && goToStep(4)}
                disabled={!step3Valid}
                className="flex-1 flex items-center justify-center gap-2 btn-gold font-body text-sm uppercase tracking-[0.06em] px-6 py-3.5 rounded-full disabled:opacity-35 disabled:cursor-not-allowed transition-all active:scale-[0.97]"
              >
                {t('cadastro.proximo')} <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* ────────────────────────────────────
            STEP 4 — Confirmação + WhatsApp
        ──────────────────────────────────── */}
        {displayStep === 4 && (
          <div>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-[#D4A017]/15 border-2 border-[#D4A017]/40 flex items-center justify-center mx-auto mb-4">
                <Check className="text-[#D4A017]" size={30} />
              </div>
              <h3 className="font-display text-2xl uppercase text-white mb-2">{t('cadastro.tudo_certo')}</h3>
              <p className="font-body text-sm text-white/40">
                {t('cadastro.revise')}
              </p>
            </div>

            <div className="cad-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06] mb-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-body text-xs uppercase tracking-[0.08em] text-[#D4A017] px-3 py-1.5 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/20">
                  {tipoLabel}
                </span>
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="font-body text-xs text-white/30 hover:text-[#D4A017] transition-colors"
                >
                  {t('cadastro.alterar')}
                </button>
              </div>

              <div className="h-[1px] bg-white/[0.06]" />

              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <SummaryItem label={t('cadastro.resumo.atleta')} value={form.nomeAtleta} onEdit={() => goToStep(2)} />
                <SummaryItem label={t('cadastro.resumo.responsavel')} value={form.nomeResponsavel} onEdit={() => goToStep(2)} />
                <SummaryItem label={t('cadastro.resumo.telefone')} value={form.telefone} onEdit={() => goToStep(2)} />
                <SummaryItem label={t('cadastro.resumo.cidade')} value={form.cidade} onEdit={() => goToStep(2)} />
                {form.categoria && (
                  <SummaryItem label={t('cadastro.resumo.categoria')} value={form.categoria} onEdit={() => goToStep(3)} />
                )}
                {form.posicao && (
                  <SummaryItem label={t('cadastro.resumo.posicao')} value={form.posicao} onEdit={() => goToStep(3)} />
                )}
              </div>

              {planoLabel && (
                <>
                  <div className="h-[1px] bg-white/[0.06]" />
                  <div>
                    <p className="font-body text-[10px] uppercase tracking-[0.06em] text-white/30 mb-1">
                      {t('cadastro.plano_selecionado')}
                    </p>
                    <p className="font-body text-sm text-[#D4A017]">{planoLabel}</p>
                  </div>
                </>
              )}
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cad-card w-full flex items-center justify-center gap-3 bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 active:scale-[0.97] transition-all font-body text-sm uppercase tracking-[0.08em] px-6 py-4 rounded-full"
            >
              <MessageCircle size={20} />
              {t('cadastro.enviar_whatsapp')}
            </a>

            <p className="text-center font-body text-[11px] text-white/25 mt-3 px-4">
              {t('cadastro.redirect_aviso')}
            </p>

            <div className="flex gap-3 mt-4">
              <button
                type="button"
                onClick={() => goToStep(3)}
                className="flex-1 flex items-center justify-center gap-1.5 font-body text-xs uppercase tracking-[0.06em] border border-white/15 text-white/40 px-4 py-3 rounded-full hover:border-white/30 hover:text-white/60 transition-all active:scale-[0.97]"
              >
                <ChevronLeft size={13} /> {t('cadastro.editar')}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="flex-1 flex items-center justify-center font-body text-xs uppercase tracking-[0.06em] text-white/25 hover:text-white/45 px-4 py-3 rounded-full transition-all"
              >
                {t('cadastro.novo_cadastro')}
              </button>
            </div>
          </div>
        )}
        </div>

      </div>

      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}

function SummaryItem({
  label,
  value,
  onEdit,
}: {
  label: string
  value: string
  onEdit: () => void
}) {
  return (
    <div className="min-w-0">
      <p className="font-body text-[10px] uppercase tracking-[0.06em] text-white/30 mb-0.5">{label}</p>
      <p
        className="font-body text-sm text-white/75 truncate cursor-pointer hover:text-[#D4A017] transition-colors"
        onClick={onEdit}
        title={value}
      >
        {value}
      </p>
    </div>
  )
}
