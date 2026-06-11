import { type FormEvent, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCreateWaitlistEntry } from '@workspace/api-client-react'
import { Check, Loader2, MessageCircle, Send } from 'lucide-react'

const WHATSAPP = '5511947408876'
const AGES = [3, 4, 5, 6]

interface FormState {
  nomeResponsavel: string
  telefone: string
  email: string
  nomeCrianca: string
  idadeCrianca: string
  bairro: string
  cidade: string
  observacoes: string
}

const initialForm: FormState = {
  nomeResponsavel: '',
  telefone: '',
  email: '',
  nomeCrianca: '',
  idadeCrianca: '',
  bairro: '',
  cidade: '',
  observacoes: '',
}

export default function WaitlistForm() {
  const { t } = useTranslation()
  const createEntry = useCreateWaitlistEntry()
  const [form, setForm] = useState<FormState>(initialForm)

  const update = (field: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const valid =
    !!form.nomeResponsavel &&
    !!form.telefone &&
    !!form.nomeCrianca &&
    !!form.idadeCrianca &&
    !!form.bairro

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid || createEntry.isPending) return
    createEntry.mutate({
      data: {
        nomeResponsavel: form.nomeResponsavel.trim(),
        telefone: form.telefone.trim(),
        email: form.email.trim() || undefined,
        nomeCrianca: form.nomeCrianca.trim(),
        idadeCrianca: Number(form.idadeCrianca),
        bairro: form.bairro.trim(),
        cidade: form.cidade.trim() || undefined,
        observacoes: form.observacoes.trim() || undefined,
      },
    })
  }

  const whatsappMsg = useMemo(
    () =>
      [
        t('comunidade.whatsapp_intro'),
        `${t('comunidade.f_responsavel')}: ${form.nomeResponsavel}`,
        `${t('comunidade.f_crianca')}: ${form.nomeCrianca}`,
        form.idadeCrianca
          ? `${t('comunidade.f_idade')}: ${form.idadeCrianca} ${t('comunidade.f_idade_unit')}`
          : '',
        `${t('comunidade.f_bairro')}: ${form.bairro}`,
        form.cidade ? `${t('comunidade.f_cidade')}: ${form.cidade}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    [form, t]
  )

  const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP}&text=${encodeURIComponent(whatsappMsg)}`

  const inputClass =
    'w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none transition-colors'
  const labelClass = 'font-body text-xs uppercase tracking-[0.06em] text-white/50 mb-1.5 block'

  if (createEntry.isSuccess) {
    return (
      <div className="rounded-2xl bg-white/[0.02] border border-[#D4A017]/25 p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-[#D4A017]/15 border border-[#D4A017]/40 flex items-center justify-center mx-auto mb-5">
          <Check className="text-[#D4A017]" size={26} />
        </div>
        <h3 className="font-display text-2xl uppercase tracking-[0.03em] text-white mb-3">
          {t('comunidade.success_title')}
        </h3>
        <p className="font-body text-sm text-white/60 max-w-md mx-auto mb-6">
          {t('comunidade.success_text', { child: form.nomeCrianca })}
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 btn-gold font-body text-sm uppercase tracking-[0.06em] px-6 py-3.5 rounded-full active:scale-[0.97] transition-all"
        >
          <MessageCircle size={16} /> {t('comunidade.success_whatsapp')}
        </a>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5 sm:p-7 space-y-4"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>{t('comunidade.f_responsavel')} *</label>
          <input
            type="text"
            value={form.nomeResponsavel}
            onChange={(e) => update('nomeResponsavel', e.target.value)}
            className={inputClass}
            placeholder={t('comunidade.f_responsavel_ph')}
          />
        </div>
        <div>
          <label className={labelClass}>{t('comunidade.f_telefone')} *</label>
          <input
            type="tel"
            value={form.telefone}
            onChange={(e) => update('telefone', e.target.value)}
            className={inputClass}
            placeholder={t('comunidade.f_telefone_ph')}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>{t('comunidade.f_email')}</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          className={inputClass}
          placeholder={t('comunidade.f_email_ph')}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>{t('comunidade.f_crianca')} *</label>
          <input
            type="text"
            value={form.nomeCrianca}
            onChange={(e) => update('nomeCrianca', e.target.value)}
            className={inputClass}
            placeholder={t('comunidade.f_crianca_ph')}
          />
        </div>
        <div>
          <label className={labelClass}>{t('comunidade.f_idade')} *</label>
          <select
            value={form.idadeCrianca}
            onChange={(e) => update('idadeCrianca', e.target.value)}
            className={`${inputClass} appearance-none`}
          >
            <option value="" className="bg-[#1A1A1A]">
              {t('comunidade.f_idade_sel')}
            </option>
            {AGES.map((age) => (
              <option key={age} value={age} className="bg-[#1A1A1A]">
                {age} {t('comunidade.f_idade_unit')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>{t('comunidade.f_bairro')} *</label>
          <input
            type="text"
            value={form.bairro}
            onChange={(e) => update('bairro', e.target.value)}
            className={inputClass}
            placeholder={t('comunidade.f_bairro_ph')}
          />
        </div>
        <div>
          <label className={labelClass}>{t('comunidade.f_cidade')}</label>
          <input
            type="text"
            value={form.cidade}
            onChange={(e) => update('cidade', e.target.value)}
            className={inputClass}
            placeholder={t('comunidade.f_cidade_ph')}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>{t('comunidade.f_obs')}</label>
        <textarea
          value={form.observacoes}
          onChange={(e) => update('observacoes', e.target.value)}
          rows={3}
          className={`${inputClass} resize-none`}
          placeholder={t('comunidade.f_obs_ph')}
        />
      </div>

      {createEntry.isError && (
        <p className="font-body text-sm text-red-400/90 text-center">{t('comunidade.error_text')}</p>
      )}

      <button
        type="submit"
        disabled={!valid || createEntry.isPending}
        className="w-full flex items-center justify-center gap-2 btn-gold font-body text-sm uppercase tracking-[0.06em] px-6 py-3.5 rounded-full disabled:opacity-35 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
      >
        {createEntry.isPending ? (
          <>
            <Loader2 size={16} className="animate-spin" /> {t('comunidade.submitting')}
          </>
        ) : (
          <>
            {t('comunidade.submit')} <Send size={16} />
          </>
        )}
      </button>
      <p className="text-center font-body text-[11px] text-white/25">{t('comunidade.obrigatorio')}</p>
    </form>
  )
}
