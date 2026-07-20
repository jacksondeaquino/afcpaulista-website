import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, Check, CreditCard, Phone, Star } from 'lucide-react'
import { useCreateTryout } from '@workspace/api-client-react'
import type { Tryout } from '@workspace/api-client-react'

const WHATSAPP = '5511947408876'
const CATEGORIAS = ['Sub 15', 'Sub 17', 'Sub 20'] as const

type FormState = {
  categoria: string
  nome: string
  sobrenome: string
  dataNascimento: string
  nomeResponsavel: string
  telefoneResponsavel: string
  endereco: string
  cidade: string
  documento: string
  telefone: string
  email: string
  posicao: string
  experiencia: string
  motivacao: string
  videoLink: string
  moradorBJ: boolean | null
}

const initialForm: FormState = {
  categoria: '',
  nome: '',
  sobrenome: '',
  dataNascimento: '',
  nomeResponsavel: '',
  telefoneResponsavel: '',
  endereco: '',
  cidade: '',
  documento: '',
  telefone: '',
  email: '',
  posicao: '',
  experiencia: '',
  motivacao: '',
  videoLink: '',
  moradorBJ: null,
}

function ageFrom(dateStr: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null
  const dob = new Date(`${dateStr}T00:00:00Z`)
  if (Number.isNaN(dob.getTime())) return null
  const now = new Date()
  let age = now.getUTCFullYear() - dob.getUTCFullYear()
  const m = now.getUTCMonth() - dob.getUTCMonth()
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) age -= 1
  return age
}

type TextStepId =
  | 'nome'
  | 'sobrenome'
  | 'dataNascimento'
  | 'nomeResponsavel'
  | 'telefoneResponsavel'
  | 'endereco'
  | 'cidade'
  | 'documento'
  | 'telefone'
  | 'email'
  | 'experiencia'
  | 'motivacao'
  | 'videoLink'

type Step =
  | { kind: 'categoria' }
  | { kind: 'text'; id: TextStepId; inputType?: string; multiline?: boolean }
  | { kind: 'posicao' }
  | { kind: 'moradorBJ' }
  | { kind: 'review' }

export default function TryoutStepper() {
  const { t } = useTranslation()
  const [form, setForm] = useState<FormState>(initialForm)
  const [stepIndex, setStepIndex] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Tryout | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const createTryout = useCreateTryout()

  const age = ageFrom(form.dataNascimento)
  const isMinor = age !== null && age < 18

  const steps: Step[] = useMemo(() => {
    const list: Step[] = [
      { kind: 'categoria' },
      { kind: 'text', id: 'nome' },
      { kind: 'text', id: 'sobrenome' },
      { kind: 'text', id: 'dataNascimento', inputType: 'date' },
    ]
    if (isMinor) {
      list.push({ kind: 'text', id: 'nomeResponsavel' })
      list.push({ kind: 'text', id: 'telefoneResponsavel', inputType: 'tel' })
    }
    list.push(
      { kind: 'text', id: 'endereco' },
      { kind: 'text', id: 'cidade' },
      { kind: 'text', id: 'documento' },
      { kind: 'text', id: 'telefone', inputType: 'tel' },
      { kind: 'text', id: 'email', inputType: 'email' },
      { kind: 'posicao' },
      { kind: 'text', id: 'experiencia', multiline: true },
      { kind: 'text', id: 'motivacao', multiline: true },
      { kind: 'text', id: 'videoLink', inputType: 'url' },
      { kind: 'moradorBJ' },
      { kind: 'review' }
    )
    return list
  }, [isMinor])

  const step = steps[Math.min(stepIndex, steps.length - 1)]
  const posicoes = t('avaliacao_video.posicoes', { returnObjects: true }) as string[]

  const animateSwap = (next: number) => {
    const el = contentRef.current
    if (!el) {
      setStepIndex(next)
      return
    }
    gsap.to(el, {
      opacity: 0,
      x: next > stepIndex ? -24 : 24,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setStepIndex(next)
        gsap.fromTo(
          el,
          { opacity: 0, x: next > stepIndex ? 24 : -24 },
          { opacity: 1, x: 0, duration: 0.24, ease: 'power2.out' }
        )
      },
    })
  }

  const stepValue = (s: Step): string | boolean | null => {
    if (s.kind === 'categoria') return form.categoria
    if (s.kind === 'posicao') return form.posicao
    if (s.kind === 'moradorBJ') return form.moradorBJ
    if (s.kind === 'text') return form[s.id]
    return null
  }

  const validateCurrent = (): string | null => {
    if (step.kind === 'categoria' && !form.categoria) return t('tryout.err_obrigatorio')
    if (step.kind === 'posicao' && !form.posicao) return t('tryout.err_obrigatorio')
    if (step.kind === 'moradorBJ' && form.moradorBJ === null) return t('tryout.err_obrigatorio')
    if (step.kind === 'text') {
      const value = form[step.id].trim()
      if (!value) return t('tryout.err_obrigatorio')
      if (step.id === 'dataNascimento') {
        const a = ageFrom(value)
        if (a === null) return t('tryout.err_data')
        if (a < 12 || a > 25) return t('tryout.err_idade')
      }
      if (step.id === 'email' && !/.+@.+\..+/.test(value)) return t('tryout.err_email')
    }
    return null
  }

  const goNext = () => {
    const err = validateCurrent()
    if (err) {
      setError(err)
      return
    }
    setError(null)
    if (stepIndex < steps.length - 1) animateSwap(stepIndex + 1)
  }

  const goBack = () => {
    setError(null)
    if (stepIndex > 0) animateSwap(stepIndex - 1)
  }

  const submit = () => {
    if (createTryout.isPending) return
    setError(null)
    createTryout.mutate(
      {
        data: {
          nome: form.nome.trim(),
          sobrenome: form.sobrenome.trim(),
          dataNascimento: form.dataNascimento,
          endereco: form.endereco.trim(),
          documento: form.documento.trim(),
          telefone: form.telefone.trim(),
          email: form.email.trim(),
          cidade: form.cidade.trim(),
          categoria: form.categoria as (typeof CATEGORIAS)[number],
          posicao: form.posicao,
          experiencia: form.experiencia.trim(),
          motivacao: form.motivacao.trim(),
          videoLink: form.videoLink.trim(),
          nomeResponsavel: isMinor ? form.nomeResponsavel.trim() : undefined,
          telefoneResponsavel: isMinor ? form.telefoneResponsavel.trim() : undefined,
          moradorBJ: form.moradorBJ === true,
          source: 'website',
        },
      },
      {
        onSuccess: (data) => {
          setResult(data)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        },
        onError: () => {
          setError(t('tryout.err_envio'))
        },
      }
    )
  }

  const feePreview = form.moradorBJ === true ? 375 : 750

  if (result) {
    const whatsText = encodeURIComponent(
      t('tryout.whats_msg', { id: result.id, categoria: result.categoria })
    )
    return (
      <div className="av-card p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08] text-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500/20 to-green-900/10 flex items-center justify-center mx-auto mb-5 border border-green-500/30">
          <Check className="text-green-400" size={40} />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/30 mb-3">
          <Star className="text-[#D4A017]" size={12} />
          <span className="font-body text-xs uppercase tracking-[0.15em] text-[#D4A017]">
            {t('tryout.sucesso_numero', { id: result.id })}
          </span>
        </div>
        <h3 className="font-display text-3xl text-white uppercase mb-3">
          {t('tryout.sucesso_titulo')}
        </h3>
        <p className="font-body text-sm text-white/60 mb-2">
          {t('tryout.sucesso_valor', { valor: result.valor })}
        </p>
        <p className="font-body text-xs text-white/40 mb-6">{t('tryout.sucesso_text')}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {result.paymentLink ? (
            <a
              href={result.paymentLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold inline-flex items-center justify-center gap-2 font-body text-sm uppercase tracking-[0.06em] px-6 py-3 rounded-full"
            >
              <CreditCard size={16} /> {t('tryout.sucesso_pagar')}
            </a>
          ) : (
            <span className="inline-flex items-center justify-center gap-2 font-body text-xs text-white/50 px-6 py-3">
              {t('tryout.sucesso_pagamento_whats')}
            </span>
          )}
          <a
            href={`https://api.whatsapp.com/send?phone=${WHATSAPP}&text=${whatsText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 font-body text-sm uppercase tracking-[0.06em] bg-green-500/10 border border-green-500/30 text-green-400 px-6 py-3 rounded-full hover:bg-green-500/20 transition-colors"
          >
            <Phone size={16} /> {t('tryout.sucesso_whats')}
          </a>
        </div>
      </div>
    )
  }

  const progress = Math.round(((stepIndex + 1) / steps.length) * 100)

  const textInputClass =
    'w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none'

  return (
    <div
      id="form-avaliacao-video"
      className="av-card p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08]"
    >
      <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white mb-1">
        {t('tryout.form_titulo')}
      </h3>
      <p className="font-body text-xs text-white/40 mb-5">{t('tryout.form_sub')}</p>

      <div className="h-1 rounded-full bg-white/[0.06] mb-2 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#D4A017] to-[#B8860B] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="font-body text-[10px] uppercase tracking-[0.08em] text-white/30 mb-6">
        {t('tryout.progresso', { atual: stepIndex + 1, total: steps.length })}
      </p>

      <div ref={contentRef}>
        {step.kind === 'categoria' && (
          <div>
            <p className="font-body text-sm text-white/80 mb-4">{t('tryout.q_categoria')}</p>
            <div className="grid grid-cols-3 gap-3">
              {CATEGORIAS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, categoria: c }))}
                  className={`font-display text-lg uppercase py-4 rounded-xl border transition-all ${
                    form.categoria === c
                      ? 'bg-[#D4A017]/20 border-[#D4A017]/50 text-[#D4A017]'
                      : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:border-[#D4A017]/30'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {step.kind === 'text' && (
          <div>
            <p className="font-body text-sm text-white/80 mb-1">{t(`tryout.q_${step.id}`)}</p>
            <p className="font-body text-xs text-white/35 mb-4">{t(`tryout.h_${step.id}`)}</p>
            {step.multiline ? (
              <textarea
                autoFocus
                rows={4}
                value={form[step.id]}
                onChange={(e) => setForm((p) => ({ ...p, [step.id]: e.target.value }))}
                className={`${textInputClass} resize-none`}
                placeholder={t(`tryout.ph_${step.id}`)}
              />
            ) : (
              <input
                autoFocus
                type={step.inputType ?? 'text'}
                value={form[step.id]}
                onChange={(e) => setForm((p) => ({ ...p, [step.id]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    goNext()
                  }
                }}
                className={textInputClass}
                placeholder={t(`tryout.ph_${step.id}`)}
              />
            )}
          </div>
        )}

        {step.kind === 'posicao' && (
          <div>
            <p className="font-body text-sm text-white/80 mb-4">{t('tryout.q_posicao')}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {posicoes.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, posicao: p }))}
                  className={`font-body text-xs uppercase tracking-[0.04em] py-3 px-2 rounded-lg border transition-all ${
                    form.posicao === p
                      ? 'bg-[#D4A017]/20 border-[#D4A017]/50 text-[#D4A017]'
                      : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:border-[#D4A017]/30'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {step.kind === 'moradorBJ' && (
          <div>
            <p className="font-body text-sm text-white/80 mb-1">{t('tryout.q_moradorBJ')}</p>
            <p className="font-body text-xs text-white/35 mb-4">{t('tryout.h_moradorBJ')}</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, moradorBJ: true }))}
                className={`font-body text-sm py-4 rounded-xl border transition-all ${
                  form.moradorBJ === true
                    ? 'bg-[#D4A017]/20 border-[#D4A017]/50 text-[#D4A017]'
                    : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:border-[#D4A017]/30'
                }`}
              >
                {t('tryout.morador_sim')}
                <span className="block font-display text-lg mt-1">R$ 375</span>
              </button>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, moradorBJ: false }))}
                className={`font-body text-sm py-4 rounded-xl border transition-all ${
                  form.moradorBJ === false
                    ? 'bg-[#D4A017]/20 border-[#D4A017]/50 text-[#D4A017]'
                    : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:border-[#D4A017]/30'
                }`}
              >
                {t('tryout.morador_nao')}
                <span className="block font-display text-lg mt-1">R$ 750</span>
              </button>
            </div>
          </div>
        )}

        {step.kind === 'review' && (
          <div>
            <p className="font-body text-sm text-white/80 mb-4">{t('tryout.q_review')}</p>
            <div className="space-y-2 mb-4 max-h-64 overflow-y-auto pr-2">
              {(
                [
                  ['categoria', form.categoria],
                  ['nome', `${form.nome} ${form.sobrenome}`],
                  ['dataNascimento', form.dataNascimento],
                  ...(isMinor
                    ? ([
                        ['nomeResponsavel', form.nomeResponsavel],
                        ['telefoneResponsavel', form.telefoneResponsavel],
                      ] as [string, string][])
                    : []),
                  ['endereco', form.endereco],
                  ['cidade', form.cidade],
                  ['documento', form.documento],
                  ['telefone', form.telefone],
                  ['email', form.email],
                  ['posicao', form.posicao],
                  ['videoLink', form.videoLink],
                ] as [string, string][]
              ).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4 text-left">
                  <span className="font-body text-[10px] uppercase tracking-[0.08em] text-white/35 flex-shrink-0">
                    {t(`tryout.r_${key}`)}
                  </span>
                  <span className="font-body text-xs text-white/80 break-all text-right">
                    {value}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-[#D4A017]/10 border border-[#D4A017]/30 mb-2">
              <p className="font-body text-xs text-white/60">{t('tryout.review_valor_label')}</p>
              <p className="font-display text-2xl text-gold-gradient">R$ {feePreview}</p>
            </div>
          </div>
        )}
      </div>

      {error && <p className="font-body text-xs text-red-400 mt-3">{error}</p>}

      <div className="flex gap-3 mt-6">
        {stepIndex > 0 && (
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-2 font-body text-xs uppercase tracking-[0.06em] text-white/50 border border-white/[0.1] px-5 py-3 rounded-full hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> {t('tryout.voltar')}
          </button>
        )}
        {step.kind === 'review' ? (
          <button
            type="button"
            onClick={submit}
            disabled={createTryout.isPending}
            className="flex-1 btn-gold font-body text-sm uppercase tracking-[0.06em] py-3 rounded-full disabled:opacity-60"
          >
            {createTryout.isPending ? t('tryout.enviando') : t('tryout.confirmar')}
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            className="flex-1 btn-gold font-body text-sm uppercase tracking-[0.06em] py-3 rounded-full inline-flex items-center justify-center gap-2"
          >
            {t('tryout.avancar')} <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
