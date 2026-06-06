import { useTranslation } from 'react-i18next'
import { Instagram, Facebook, Globe, Heart } from 'lucide-react'

const parceiros = [
  'FFF Inc',
  'Preferred Builders',
  'Futebol Futures Foundation',
  'Allan Global Soccer Management',
  'Star Party Hall',
  'One SP',
]

const navLinks = [
  'inicio',
  'clube',
  'escolinha',
  'categorias',
  'alojamento',
  'patrocinio',
  'cadastro',
  'contato',
]
const navMap: Record<string, string> = {
  inicio: '#inicio',
  clube: '#sobre',
  escolinha: '#escolinha',
  categorias: '#categorias',
  alojamento: '#alojamento',
  patrocinio: '#patrocinio',
  cadastro: '#cadastro',
  contato: '#contato',
}

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="relative w-full bg-[#0A0A0A] pt-16 pb-8">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12">
        <div className="mb-12">
          <h4 className="font-display text-sm uppercase tracking-[0.1em] text-white/40 text-center mb-6">
            {t('footer.parceiros')}
          </h4>
          <div className="flex flex-wrap justify-center gap-6">
            {parceiros.map((p) => (
              <span
                key={p}
                className="font-body text-xs text-white/30 uppercase tracking-wider px-4 py-2 rounded-full bg-white/[0.02] border border-white/[0.04]"
              >
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className="h-[1px] bg-gradient-to-r from-transparent via-[#D4A017]/30 to-transparent mb-10" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4A017] to-[#B8860B] flex items-center justify-center">
                <span className="font-display text-lg font-bold text-black">AFC</span>
              </div>
              <span className="font-display text-xl tracking-[0.1em] text-white">PAULISTA</span>
            </div>
            <p className="font-body text-sm text-white/40 leading-relaxed">{t('footer.desc')}</p>
          </div>

          <div>
            <h4 className="font-display text-sm uppercase tracking-[0.1em] text-white/60 mb-4">
              {t('footer.nav')}
            </h4>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link}>
                  <button
                    onClick={() =>
                      document.querySelector(navMap[link])?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="font-body text-sm text-white/40 hover:text-[#D4A017] transition-colors"
                  >
                    {t(`nav.${link}`)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm uppercase tracking-[0.1em] text-white/60 mb-4">
              {t('footer.redes')}
            </h4>
            <div className="flex gap-3 mb-6">
              <a
                href="https://www.instagram.com/afcpaulista?igsh=d3V4N3Bsd2NsdHQz"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center hover:bg-[#D4A017]/20 transition-colors"
              >
                <Instagram size={18} className="text-white/60" />
              </a>
              <a
                href="https://facebook.com/afcpaulista"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center hover:bg-[#D4A017]/20 transition-colors"
              >
                <Facebook size={18} className="text-white/60" />
              </a>
              <a
                href="https://www.afcpaulista.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center hover:bg-[#D4A017]/20 transition-colors"
              >
                <Globe size={18} className="text-white/60" />
              </a>
            </div>
            <p className="font-body text-xs text-white/30">{t('contato.footer_endereco')}</p>
          </div>
        </div>

        <div className="pt-6 border-t border-white/[0.04] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs text-white/30">{t('footer.copyright')}</p>
          <p className="font-body text-xs text-white/30 flex items-center gap-1">
            {t('footer.feito')} <Heart size={12} className="text-[#D4A017]" /> {t('footer.futebol')}
          </p>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent" />
    </footer>
  )
}
