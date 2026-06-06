import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Phone,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Globe,
  Users,
  Send,
  CheckCircle,
} from 'lucide-react'

export default function Contato() {
  const { t } = useTranslation()
  const [formEnviado, setFormEnviado] = useState(false)
  const [formData, setFormData] = useState({ nome: '', email: '', assunto: '', mensagem: '' })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const texto = `Olá! Sou ${formData.nome} (${formData.email}).%0A%0AAssunto: ${formData.assunto}%0A%0A${formData.mensagem}`
    window.open(`https://api.whatsapp.com/send?phone=5511947408876&text=${texto}`, '_blank')
    setFormEnviado(true)
    setTimeout(() => setFormEnviado(false), 5000)
  }

  const diretoria = [
    { cargo: t('contato.presidente'), nome: 'Flavia Cerqueira', tel: '5511947408876' },
    { cargo: t('contato.vice'), nome: 'Gabriel Cerqueira', tel: '5511947408876' },
    { cargo: t('contato.diretor'), nome: 'Adilson Cerqueira', tel: '5511947408876' },
    { cargo: t('contato.diretor_int'), nome: 'Jackson de Aquino', tel: '5511947408876' },
    {
      cargo: t('contato.cbf_agent'),
      nome: 'Helio da Silva',
      registro: '4965',
      tel: '5511957716614',
    },
  ]

  return (
    <section id="contato" className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="p-8 rounded-2xl bg-gradient-to-r from-[#D4A017]/10 to-transparent border border-[#D4A017]/30">
              <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white mb-6">
                {t('contato.contato_principal')}
              </h3>
              <div className="space-y-4">
                <a
                  href="https://api.whatsapp.com/send?phone=5511947408876"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                    <Phone className="text-green-400" size={22} />
                  </div>
                  <div>
                    <div className="font-body text-xs uppercase tracking-[0.1em] text-white/50">
                      {t('contato.whatsapp')}
                    </div>
                    <div className="font-body text-base text-white group-hover:text-[#D4A017] transition-colors">
                      (11) 94740-8876
                    </div>
                  </div>
                </a>
                <a href="mailto:afcpaulista@gmail.com" className="flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                    <Mail className="text-blue-400" size={22} />
                  </div>
                  <div>
                    <div className="font-body text-xs uppercase tracking-[0.1em] text-white/50">
                      {t('contato.email_label')}
                    </div>
                    <div className="font-body text-sm text-white group-hover:text-[#D4A017] transition-colors">
                      afcpaulista@gmail.com
                    </div>
                  </div>
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Estrada+Municipal+Bento+Rodrigues+Dos+Santos+193+Bom+Jesus+Dos+Perdoes+SP"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center group-hover:bg-red-500/20 transition-colors relative">
                    <MapPin className="text-red-400" size={22} />
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#D4A017] rounded-full flex items-center justify-center">
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#0A0A0A"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </span>
                  </div>
                  <div>
                    <div className="font-body text-xs uppercase tracking-[0.1em] text-white/50 flex items-center gap-2">
                      {t('contato.endereco')}
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D4A017]/20 border border-[#D4A017]/40">
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#D4A017"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span className="text-[9px] text-[#D4A017] normal-case tracking-normal font-medium">
                          {t('contato.gps')}
                        </span>
                      </span>
                    </div>
                    <div className="font-body text-sm text-white/70 group-hover:text-[#D4A017] transition-colors">
                      {t('contato.footer_endereco')}
                    </div>
                    <div className="font-body text-xs text-white/40">{t('contato.cep')}</div>
                  </div>
                </a>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
              <h3 className="font-display text-sm uppercase tracking-[0.06em] text-white mb-4">
                {t('contato.redes')}
              </h3>
              <div className="flex gap-4">
                <a
                  href="https://www.instagram.com/afcpaulista?igsh=d3V4N3Bsd2NsdHQz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center hover:from-purple-500/30 hover:to-pink-500/30 transition-all"
                >
                  <Instagram className="text-white" size={20} />
                </a>
                <a
                  href="https://facebook.com/afcpaulista"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center hover:bg-blue-500/20 transition-all"
                >
                  <Facebook className="text-blue-400" size={20} />
                </a>
                <a
                  href="https://www.afcpaulista.com.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-xl bg-[#D4A017]/10 flex items-center justify-center hover:bg-[#D4A017]/20 transition-all"
                >
                  <Globe className="text-[#D4A017]" size={20} />
                </a>
              </div>
            </div>

            {/* Formulário de Contato */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
              <h3 className="font-display text-sm uppercase tracking-[0.06em] text-white mb-4 flex items-center gap-2">
                <Send size={16} className="text-[#D4A017]" />
                {t('contato.form_titulo', 'Envie uma mensagem')}
              </h3>
              {formEnviado ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                  <CheckCircle className="text-green-400" size={20} />
                  <p className="font-body text-sm text-green-400">
                    {t(
                      'contato.form_sucesso',
                      'Mensagem enviada! Redirecionando para o WhatsApp...'
                    )}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    type="text"
                    placeholder={t('contato.form_nome', 'Seu nome')}
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white font-body text-sm placeholder:text-white/30 focus:border-[#D4A017]/40 focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder={t('contato.form_email', 'Seu e-mail')}
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white font-body text-sm placeholder:text-white/30 focus:border-[#D4A017]/40 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder={t('contato.form_assunto', 'Assunto')}
                    required
                    value={formData.assunto}
                    onChange={(e) => setFormData({ ...formData, assunto: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white font-body text-sm placeholder:text-white/30 focus:border-[#D4A017]/40 focus:outline-none"
                  />
                  <textarea
                    placeholder={t('contato.form_mensagem', 'Sua mensagem')}
                    required
                    rows={3}
                    value={formData.mensagem}
                    onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white font-body text-sm placeholder:text-white/30 focus:border-[#D4A017]/40 focus:outline-none resize-none"
                  />
                  <button
                    type="submit"
                    className="btn-gold w-full font-body text-sm uppercase tracking-[0.06em] px-6 py-3 rounded-full flex items-center justify-center gap-2"
                  >
                    <Send size={14} /> {t('contato.form_botao', 'Enviar pelo WhatsApp')}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <h3 className="font-display text-xl uppercase tracking-[0.04em] text-white mb-6 flex items-center gap-3">
              <Users className="text-[#D4A017]" size={22} />
              {t('contato.diretoria')}
            </h3>
            <div className="space-y-4">
              {diretoria.map((d) => (
                <div
                  key={d.cargo}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-[#D4A017]/20 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-body text-xs uppercase tracking-[0.1em] text-[#D4A017]">
                        {d.cargo}
                      </div>
                      <div className="font-body text-sm text-white mt-1">{d.nome}</div>
                      {d.registro && (
                        <div className="font-body text-xs text-white/40">
                          {t('contato.registro')}: {d.registro}
                        </div>
                      )}
                    </div>
                    {d.tel && (
                      <a
                        href={`https://api.whatsapp.com/send?phone=${d.tel}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-400 hover:text-green-300 transition-colors"
                      >
                        <Phone size={16} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
