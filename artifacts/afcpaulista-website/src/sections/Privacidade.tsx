import { useTranslation } from 'react-i18next'
import { Shield, Eye, Lock, UserCheck, FileText, MessageSquare } from 'lucide-react'

export default function Privacidade() {
  const { t } = useTranslation()

  const sections = [
    {
      icon: Eye,
      title: t('privacidade.coleta_titulo', '1. Coleta de Dados'),
      text: t(
        'privacidade.coleta_texto',
        'Coletamos dados pessoais fornecidos voluntariamente pelos pais ou responsáveis no momento da inscrição do atleta, incluindo: nome completo, data de nascimento, documento de identidade, endereço, telefone de contato, e-mail do responsável legal, informações médicas relevantes e autorização de imagem.'
      ),
    },
    {
      icon: Lock,
      title: t('privacidade.uso_titulo', '2. Uso das Informações'),
      text: t(
        'privacidade.uso_texto',
        'Os dados são utilizados exclusivamente para fins de cadastro escolar, organização de treinos e competições, comunicação com responsáveis, segurança do atleta e cumprimento de obrigações legais. Não vendemos, alugamos ou compartilhamos dados com terceiros para fins comerciais.'
      ),
    },
    {
      icon: UserCheck,
      title: t('privacidade.menores_titulo', '3. Proteção de Menores'),
      text: t(
        'privacidade.menores_texto',
        'Todos os atletas do AFC Paulista são menores de idade. A coleta de dados só é realizada com consentimento expresso dos pais ou responsáveis legais. Imagens e vídeos dos atletas só são utilizados para fins institucionais do clube com autorização prévia por escrito.'
      ),
    },
    {
      icon: Shield,
      title: t('privacidade.seguranca_titulo', '4. Segurança dos Dados'),
      text: t(
        'privacidade.seguranca_texto',
        'Adotamos medidas técnicas e administrativas para proteger os dados pessoais contra acesso não autorizado, alteração, divulgação ou destruição. Os dados são armazenados em ambiente seguro e com acesso restrito à diretoria autorizada.'
      ),
    },
    {
      icon: FileText,
      title: t('privacidade.direitos_titulo', '5. Direitos dos Titulares'),
      text: t(
        'privacidade.direitos_texto',
        'Os pais ou responsáveis podem solicitar a qualquer momento: acesso aos dados cadastrados, correção de informações incorretas, exclusão de dados pessoais, revogação do consentimento de uso de imagem e portabilidade dos dados. Para exercer esses direitos, entre em contato pelo WhatsApp (11) 94740-8876.'
      ),
    },
    {
      icon: MessageSquare,
      title: t('privacidade.contato_titulo', '6. Contato do DPO'),
      text: t(
        'privacidade.contato_texto',
        'O Encarregado de Proteção de Dados (DPO) do AFC Paulista pode ser contactado pelo e-mail contato@afcpaulista.com.br ou pelo WhatsApp (11) 94740-8876. Dúvidas sobre esta política serão respondidas em até 10 dias úteis.'
      ),
    },
  ]

  return (
    <section id="privacidade" className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      <div className="max-w-[900px] mx-auto px-6 md:px-12 pt-8">
        {/* Data de atualização */}
        <p className="font-body text-xs text-white/30 text-center mb-8">
          {t('privacidade.atualizado', 'Última atualização: 01 de Junho de 2026')}
        </p>

        <div className="space-y-8">
          {sections.map((section, i) => {
            const Icon = section.icon
            return (
              <div
                key={i}
                className="p-6 md:p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/20 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#D4A017]/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="text-[#D4A017]" size={20} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg uppercase tracking-[0.04em] text-white mb-3">
                      {section.title}
                    </h3>
                    <p className="font-body text-sm text-white/60 leading-relaxed">
                      {section.text}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Concordância */}
        <div className="mt-12 p-6 rounded-2xl bg-[#D4A017]/5 border border-[#D4A017]/20 text-center">
          <p className="font-body text-sm text-white/70">
            {t(
              'privacidade.concordancia',
              'Ao utilizar os serviços do AFC Paulista e cadastrar um atleta menor de idade, o responsável legal declara estar ciente e de acordo com os termos desta Política de Privacidade e Proteção de Dados.'
            )}
          </p>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
