import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Menu, X } from 'lucide-react'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function Navigation() {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (href: string) => {
    setMobileOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const navLinks = [
    { label: t('nav.inicio'), href: '#inicio' },
    { label: t('nav.clube'), href: '#sobre' },
    { label: t('nav.escolinha'), href: '#escolinha' },
    { label: t('nav.categorias'), href: '#categorias' },
    { label: t('nav.alojamento'), href: '#alojamento' },
    { label: t('nav.patrocinio'), href: '#patrocinio' },
    { label: t('nav.cadastro'), href: '#cadastro' },
    { label: t('nav.avaliacao_video'), href: '#avaliacao-video' },
    { label: t('nav.pagamentos'), href: '#pagamentos' },
    { label: t('nav.contato'), href: '#contato' },
  ]

  return (
    <React.Fragment>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'glass-gold shadow-lg shadow-black/30' : 'bg-transparent'}`}
      >
        <div className="max-w-[1280px] mx-auto px-6 md:px-12 h-[72px] flex items-center justify-between">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#inicio')
            }}
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4A017] to-[#B8860B] flex items-center justify-center">
              <span className="font-display text-lg font-bold text-black">AFC</span>
            </div>
            <span className="font-display text-lg tracking-[0.1em] text-white group-hover:text-[#D4A017] transition-colors">
              PAULISTA
            </span>
          </a>

          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="font-body text-[13px] uppercase tracking-[0.06em] text-white/70 hover:text-[#D4A017] transition-colors duration-300"
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo('#contato')}
              className="btn-gold font-body text-[12px] uppercase tracking-[0.08em] px-5 py-2.5 rounded-full"
            >
              {t('nav.cta')}
            </button>
            <LanguageSwitcher />
          </div>

          <div className="flex items-center gap-3 lg:hidden">
            <LanguageSwitcher />
            <button
              className="text-white"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#0A0A0A]/98 flex flex-col items-center justify-center gap-6 lg:hidden">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="font-display text-2xl uppercase tracking-[0.06em] text-white hover:text-[#D4A017] transition-colors"
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => scrollTo('#contato')}
            className="btn-gold font-body text-sm uppercase tracking-[0.08em] px-8 py-3 rounded-full mt-4"
          >
            {t('nav.cta')}
          </button>
        </div>
      )}
    </React.Fragment>
  )
}
