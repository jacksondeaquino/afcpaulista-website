import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Video, Upload, Link2, Check, Star, Phone } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

type FormType = 'link' | 'upload'

export default function AvaliacaoVideo() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)
  const [videoType, setVideoType] = useState<FormType>('link')
  const [submitted, setSubmitted] = useState(false)

  const [form, setForm] = useState({
    nome: '',
    dataNasc: '',
    cidade: '',
    categoria: '',
    posicao: '',
    videoLink: '',
    experiencia: '',
    mensagem: '',
  })

  const update = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }))

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.av-title, .av-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.av-title',
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.av-title', start: 'top 95%', once: true },
          }
        )
        gsap.utils.toArray<HTMLElement>('.av-card').forEach((card, i) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 40, scale: 0.95 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const categorias = [
    'Sub 7',
    'Sub 8',
    'Sub 9',
    'Sub 10',
    'Sub 11',
    'Sub 12',
    'Sub 13',
    'Sub 14',
    'Sub 15',
    'Sub 17',
    'Sub 20',
  ]
  const posicoes = t('avaliacao_video.posicoes', { returnObjects: true }) as string[]

  if (submitted) {
    return (
      <section
        id="avaliacao-video"
        className="relative w-full bg-[#0A0A0A] py-24 md:py-32 min-h-screen flex items-center"
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-[#D4A017]/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#D4A017]/3 rounded-full blur-[120px]" />
        </div>
        <div className="relative z-10 max-w-[640px] mx-auto px-6 text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500/20 to-green-900/10 flex items-center justify-center mx-auto mb-6 border border-green-500/30">
            <Check className="text-green-400" size={48} />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/30 mb-4">
            <Star className="text-[#D4A017]" size={12} />
            <span className="font-body text-xs uppercase tracking-[0.15em] text-[#D4A017]">
              AFC Paulista
            </span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl text-white uppercase mb-4">
            {t('avaliacao_video.sucesso_titulo')}
          </h2>
          <p className="font-body text-white/60 mb-6 leading-relaxed">
            {t('avaliacao_video.sucesso_text')}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="https://api.whatsapp.com/send?phone=5511947408876&text=Olá!%20Enviei%20meu%20vídeo%20de%20avaliação%20e%20queria%20confirmar"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 font-body text-sm uppercase tracking-[0.06em] bg-green-500/10 border border-green-500/30 text-green-400 px-6 py-3 rounded-full hover:bg-green-500/20 transition-colors"
            >
              <Phone size={16} /> {t('avaliacao_video.sucesso_whats')}
            </a>
            <button
              onClick={() => {
                setSubmitted(false)
                setForm({
                  nome: '',
                  dataNasc: '',
                  cidade: '',
                  categoria: '',
                  posicao: '',
                  videoLink: '',
                  experiencia: '',
                  mensagem: '',
                })
              }}
              className="btn-gold font-body text-sm uppercase tracking-[0.06em] px-8 py-3 rounded-full"
            >
              {t('avaliacao_video.sucesso_novo')}
            </button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent" />
      </section>
    )
  }

  return (
    <section
      id="avaliacao-video"
      ref={sectionRef}
      className="relative w-full bg-[#0A0A0A] py-24 md:py-32 overflow-hidden"
    >
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-[#D4A017]/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-[#D4A017]/3 rounded-full blur-[120px]" />
        {/* Animated dots */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle, #D4A017 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        {/* Como Funciona */}
        <div id="como-funciona-video" className="mb-20">
          <div className="text-center mb-12">
            <span className="font-body text-xs uppercase tracking-[0.2em] text-[#D4A017]">
              {t('avaliacao_video.como_titulo')}
            </span>
            <h3 className="font-display text-3xl md:text-4xl text-white uppercase mt-3">
              {t('avaliacao_video.como_sub')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(
              t('avaliacao_video.passos', { returnObjects: true }) as {
                num: string
                title: string
                desc: string
              }[]
            ).map((passo, i) => (
              <div
                key={i}
                className="av-card p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/30 transition-all duration-500 text-center group"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#D4A017]/20 to-[#B8860B]/5 border border-[#D4A017]/30 flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
                  <span className="font-display text-2xl text-gold-gradient">{passo.num}</span>
                </div>
                <h4 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-3">
                  {passo.title}
                </h4>
                <p className="font-body text-sm text-white/50">{passo.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* O que gravar */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <span className="font-body text-xs uppercase tracking-[0.2em] text-[#D4A017]">
              {t('avaliacao_video.oque_gravar')}
            </span>
            <h3 className="font-display text-3xl md:text-4xl text-white uppercase mt-3">
              {t('avaliacao_video.oque_sub')}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(
              t('avaliacao_video.drills', { returnObjects: true }) as {
                icon: string
                title: string
                desc: string
              }[]
            ).map((drill, i) => (
              <div
                key={i}
                className="av-card p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/30 transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#D4A017]/10 flex items-center justify-center flex-shrink-0 text-2xl group-hover:bg-[#D4A017]/20 transition-colors">
                    {drill.icon}
                  </div>
                  <div>
                    <h4 className="font-body text-sm font-semibold uppercase tracking-[0.04em] text-white mb-1">
                      {drill.title}
                    </h4>
                    <p className="font-body text-xs text-white/50 leading-relaxed">{drill.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dicas + Formulário lado a lado */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {/* Dicas */}
          <div className="av-card p-8 rounded-2xl bg-gradient-to-br from-[#D4A017]/5 to-transparent border border-[#D4A017]/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[#D4A017]/20 flex items-center justify-center">
                <Star className="text-[#D4A017]" size={20} />
              </div>
              <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white">
                {t('avaliacao_video.dicas_titulo')}
              </h3>
            </div>
            <ul className="space-y-3">
              {(t('avaliacao_video.dicas', { returnObjects: true }) as string[]).map((dica, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#D4A017]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[#D4A017] text-[10px] font-bold">{i + 1}</span>
                  </span>
                  <span className="font-body text-sm text-white/70">{dica}</span>
                </li>
              ))}
            </ul>

            {/* WhatsApp */}
            <div className="mt-8 p-4 rounded-xl bg-green-500/5 border border-green-500/20">
              <p className="font-body text-xs text-white/50 mb-2">
                {t('avaliacao_video.whatsapp_aviso')}
              </p>
              <a
                href="https://api.whatsapp.com/send?phone=5511947408876&text=Olá!%20Quero%20enviar%20meu%20vídeo%20de%20avaliação"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-body text-sm text-green-400 hover:text-green-300 transition-colors"
              >
                <Phone size={16} /> (11) 94740-8876
              </a>
            </div>
          </div>

          {/* Formulário */}
          <div
            id="form-avaliacao-video"
            className="av-card p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08]"
          >
            <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white mb-2">
              {t('avaliacao_video.form_titulo')}
            </h3>
            <p className="font-body text-xs text-white/40 mb-6">{t('avaliacao_video.form_sub')}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-1 block">
                    {t('avaliacao_video.nome')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nome}
                    onChange={(e) => update('nome', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('avaliacao_video.nome_ph')}
                  />
                </div>
                <div>
                  <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-1 block">
                    {t('avaliacao_video.data_nasc')} *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dataNasc}
                    onChange={(e) => update('dataNasc', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-1 block">
                    {t('avaliacao_video.cidade')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.cidade}
                    onChange={(e) => update('cidade', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                    placeholder={t('avaliacao_video.cidade_ph')}
                  />
                </div>
                <div>
                  <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-1 block">
                    {t('avaliacao_video.categoria')} *
                  </label>
                  <select
                    required
                    value={form.categoria}
                    onChange={(e) => update('categoria', e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none appearance-none"
                  >
                    <option value="" className="bg-[#1A1A1A]">
                      {t('avaliacao_video.cat_sel')}
                    </option>
                    {categorias.map((c) => (
                      <option key={c} value={c} className="bg-[#1A1A1A]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-1 block">
                  {t('avaliacao_video.posicao')}
                </label>
                <select
                  value={form.posicao}
                  onChange={(e) => update('posicao', e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none appearance-none"
                >
                  <option value="" className="bg-[#1A1A1A]">
                    {t('avaliacao_video.pos_sel')}
                  </option>
                  {posicoes.map((p) => (
                    <option key={p} value={p} className="bg-[#1A1A1A]">
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {/* Video input */}
              <div>
                <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-2 block">
                  {t('avaliacao_video.video_opcao')} *
                </label>
                <div className="flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setVideoType('link')}
                    className={`flex-1 font-body text-xs uppercase tracking-[0.06em] py-2 rounded-lg transition-all ${videoType === 'link' ? 'bg-[#D4A017]/20 border border-[#D4A017]/40 text-[#D4A017]' : 'bg-white/[0.03] border border-white/[0.06] text-white/40'}`}
                  >
                    <Link2 size={14} className="inline mr-1" /> Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoType('upload')}
                    className={`flex-1 font-body text-xs uppercase tracking-[0.06em] py-2 rounded-lg transition-all ${videoType === 'upload' ? 'bg-[#D4A017]/20 border border-[#D4A017]/40 text-[#D4A017]' : 'bg-white/[0.03] border border-white/[0.06] text-white/40'}`}
                  >
                    <Upload size={14} className="inline mr-1" /> Upload
                  </button>
                </div>

                {videoType === 'link' ? (
                  <div>
                    <input
                      type="url"
                      required
                      value={form.videoLink}
                      onChange={(e) => update('videoLink', e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                      placeholder={t('avaliacao_video.video_link_ph')}
                    />
                    <p className="font-body text-[10px] text-white/30 mt-1">
                      {t('avaliacao_video.video_obs')}
                    </p>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-white/[0.08] rounded-lg p-6 text-center hover:border-[#D4A017]/30 transition-colors">
                    <Upload className="text-white/20 mx-auto mb-2" size={24} />
                    <p className="font-body text-xs text-white/40">
                      {t('avaliacao_video.video_upload')}
                    </p>
                    <input type="file" accept="video/*" className="hidden" id="video-upload" />
                    <label
                      htmlFor="video-upload"
                      className="mt-2 inline-block font-body text-xs text-[#D4A017] cursor-pointer hover:underline"
                    >
                      Selecionar arquivo
                    </label>
                  </div>
                )}
              </div>

              <div>
                <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-1 block">
                  {t('avaliacao_video.experiencia')}
                </label>
                <input
                  type="text"
                  value={form.experiencia}
                  onChange={(e) => update('experiencia', e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none"
                  placeholder={t('avaliacao_video.experiencia_ph')}
                />
              </div>

              <div>
                <label className="font-body text-[10px] uppercase tracking-[0.08em] text-white/40 mb-1 block">
                  {t('avaliacao_video.mensagem')}
                </label>
                <textarea
                  value={form.mensagem}
                  onChange={(e) => update('mensagem', e.target.value)}
                  rows={3}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-white font-body text-sm focus:border-[#D4A017]/50 focus:outline-none resize-none"
                  placeholder={t('avaliacao_video.mensagem_ph')}
                />
              </div>

              <button
                type="submit"
                className="w-full btn-gold font-body text-sm uppercase tracking-[0.06em] py-3.5 rounded-full flex items-center justify-center gap-2"
              >
                <Video size={18} /> {t('avaliacao_video.submit')}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent" />
    </section>
  )
}
