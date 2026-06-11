import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useState, useEffect, useRef, Suspense } from 'react'
import { Menu, X, Phone, ChevronDown } from 'lucide-react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import LanguageSwitcher from './LanguageSwitcher'
import Patrocinadores from './Patrocinadores'
import Seo from '../seo/Seo'

interface DropdownGroup {
  label: string
  items: { key: string; path: string }[]
}

const dropdownGroups: DropdownGroup[] = [
  {
    label: 'Sobre o Clube',
    items: [
      { key: 'clube', path: '/clube' },
      { key: 'metodologia', path: '/metodologia' },
      { key: 'alojamento', path: '/alojamento' },
      { key: 'patrocinio', path: '/patrocinio' },
      { key: 'doacoes', path: '/doacoes' },
      { key: 'reviews', path: '/reviews' },
    ],
  },
  {
    label: 'Futebol',
    items: [
      { key: 'escolinha', path: '/escolinha' },
      { key: 'categorias', path: '/categorias' },
      { key: 'avaliacao_video', path: '/avaliacao-video' },
      { key: 'galeria', path: '/galeria' },
    ],
  },
  {
    label: 'Inscrições',
    items: [
      { key: 'cadastro', path: '/cadastro' },
      { key: 'comunidade', path: '/comunidade' },
      { key: 'pagamentos', path: '/pagamentos' },
    ],
  },
  {
    label: 'Contato',
    items: [{ key: 'contato', path: '/contato' }],
  },
]

const standaloneItems = [{ key: 'inicio', path: '/' }]

export default function Layout() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [mobileOpenGroup, setMobileOpenGroup] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setOpenDropdown(null)
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Kill all leftover ScrollTrigger instances on route change before the next
  // page's triggers initialize. This cleanup runs during React's effect-destroy
  // pass (after the old page unmounts, before the new page's section effects
  // create fresh triggers), preventing stale triggers from a previous route
  // from conflicting with the next page on slow connections.
  useEffect(() => {
    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill())
    }
  }, [location.pathname])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const isActive = (path: string) => location.pathname === path
  const isGroupActive = (items: { path: string }[]) => items.some((item) => isActive(item.path))

  return (
    <div className="relative min-h-screen bg-[#0A0A0A]">
      <Seo />
      {/* Fixed Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[200] transition-all duration-500 ${scrolled || location.pathname !== '/' ? 'glass-gold shadow-lg shadow-black/30' : 'bg-transparent'}`}
      >
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 h-[64px] flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 group">
            <img
              src="/images/galeria/logo-oficial.jpg"
              alt="AFC Paulista"
              className="w-9 h-9 object-contain rounded-full"
            />
            <span className="font-display text-base tracking-[0.1em] text-white group-hover:text-[#D4A017] transition-colors">
              PAULISTA
            </span>
          </button>

          {/* Desktop nav with dropdowns */}
          <div className="hidden xl:flex items-center gap-1" ref={dropdownRef}>
            {/* Standalone items */}
            {standaloneItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`font-body text-[11px] uppercase tracking-[0.05em] px-3 py-1.5 rounded transition-all duration-300 ${isActive(item.path) ? 'text-[#0A0A0A] bg-[#D4A017] font-semibold' : 'text-white/60 hover:text-[#D4A017]'}`}
              >
                {t(`nav.${item.key}`)}
              </button>
            ))}

            {/* Dropdown groups */}
            {dropdownGroups.map((group) => (
              <div key={group.label} className="relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === group.label ? null : group.label)}
                  onMouseEnter={() => setOpenDropdown(group.label)}
                  className={`font-body text-[11px] uppercase tracking-[0.05em] px-3 py-1.5 rounded transition-all duration-300 flex items-center gap-1 ${isGroupActive(group.items) ? 'text-[#D4A017]' : 'text-white/60 hover:text-[#D4A017]'}`}
                >
                  {group.label}
                  <ChevronDown
                    size={12}
                    className={`transition-transform duration-200 ${openDropdown === group.label ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Dropdown menu */}
                {openDropdown === group.label && (
                  <div
                    className="absolute top-full left-0 mt-1 w-48 py-2 rounded-xl bg-[#111111]/95 border border-[#D4A017]/20 shadow-xl shadow-black/40 backdrop-blur-md"
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    {group.items.map((item) => (
                      <button
                        key={item.path}
                        onClick={() => {
                          navigate(item.path)
                          setOpenDropdown(null)
                        }}
                        className={`w-full text-left px-4 py-2 font-body text-xs uppercase tracking-[0.05em] transition-colors ${isActive(item.path) ? 'text-[#D4A017] bg-[#D4A017]/10' : 'text-white/70 hover:text-[#D4A017] hover:bg-white/[0.03]'}`}
                      >
                        {t(`nav.${item.key}`)}
                      </button>
                    ))}
                    {group.label === 'Contato' && (
                      <a
                        href="https://wa.me/5511947408876"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full text-left px-4 py-2 font-body text-xs uppercase tracking-[0.05em] text-green-400 hover:text-green-300 hover:bg-white/[0.03] transition-colors flex items-center gap-2"
                      >
                        <Phone size={10} /> WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}

            <a
              href="https://wa.me/5511947408876"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold font-body text-[10px] uppercase tracking-[0.08em] px-3 py-1.5 rounded-full flex items-center gap-1 ml-2"
            >
              <Phone size={10} /> WhatsApp
            </a>
            <LanguageSwitcher />
          </div>

          {/* Mobile */}
          <div className="flex xl:hidden items-center gap-3">
            <button className="text-white" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[190] bg-[#0A0A0A] pt-20 px-6 pb-8 overflow-y-auto xl:hidden">
          <div className="flex flex-col gap-2">
            {/* Standalone */}
            <button
              onClick={() => {
                navigate('/')
                setMobileOpen(false)
              }}
              className={`font-display text-lg uppercase tracking-[0.06em] text-left py-3 border-b border-white/5 transition-colors ${isActive('/') ? 'text-[#D4A017]' : 'text-white hover:text-[#D4A017]'}`}
            >
              {t('nav.inicio')}
            </button>

            {/* Dropdown groups */}
            {dropdownGroups.map((group) => (
              <div key={group.label} className="border-b border-white/5">
                <button
                  onClick={() =>
                    setMobileOpenGroup(mobileOpenGroup === group.label ? null : group.label)
                  }
                  className={`w-full font-display text-lg uppercase tracking-[0.06em] text-left py-3 flex items-center justify-between transition-colors ${isGroupActive(group.items) ? 'text-[#D4A017]' : 'text-white hover:text-[#D4A017]'}`}
                >
                  {group.label}
                  <ChevronDown
                    size={18}
                    className={`transition-transform duration-200 ${mobileOpenGroup === group.label ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileOpenGroup === group.label && (
                  <div className="pl-4 pb-3 flex flex-col gap-2">
                    {group.items.map((item) => (
                      <button
                        key={item.path}
                        onClick={() => {
                          navigate(item.path)
                          setMobileOpen(false)
                        }}
                        className={`font-body text-sm uppercase tracking-[0.05em] text-left py-2 transition-colors ${isActive(item.path) ? 'text-[#D4A017]' : 'text-white/60 hover:text-[#D4A017]'}`}
                      >
                        {t(`nav.${item.key}`)}
                      </button>
                    ))}
                    {group.label === 'Contato' && (
                      <a
                        href="https://wa.me/5511947408876"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body text-sm uppercase tracking-[0.05em] text-green-400 hover:text-green-300 py-2 flex items-center gap-2"
                      >
                        <Phone size={14} /> WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}

            <a
              href="https://wa.me/5511947408876"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold font-body text-sm uppercase tracking-[0.06em] px-6 py-3 rounded-full text-center mt-4 flex items-center justify-center gap-2"
            >
              <Phone size={16} /> WhatsApp: (11) 94740-8876
            </a>

            <div className="mt-4 flex justify-center">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="pt-[64px]">
        <Suspense fallback={<div className="min-h-screen bg-[#0A0A0A]" />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Patrocinadores */}
      <Patrocinadores />

      {/* Footer */}
      <footer className="bg-[#0A0A0A] border-t border-white/[0.04] py-8">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img
              src="/images/galeria/logo-oficial.jpg"
              alt="AFC Paulista"
              className="w-6 h-6 object-contain rounded-full"
            />
            <span className="font-display text-sm tracking-[0.1em] text-white/60">PAULISTA</span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/')}
              className="font-body text-[10px] uppercase tracking-[0.06em] text-white/30 hover:text-[#D4A017] transition-colors"
            >
              {t('nav.inicio')}
            </button>
            <button
              onClick={() => navigate('/clube')}
              className="font-body text-[10px] uppercase tracking-[0.06em] text-white/30 hover:text-[#D4A017] transition-colors"
            >
              {t('nav.clube')}
            </button>
            <button
              onClick={() => navigate('/escolinha')}
              className="font-body text-[10px] uppercase tracking-[0.06em] text-white/30 hover:text-[#D4A017] transition-colors"
            >
              {t('nav.escolinha')}
            </button>
            <button
              onClick={() => navigate('/contato')}
              className="font-body text-[10px] uppercase tracking-[0.06em] text-white/30 hover:text-[#D4A017] transition-colors"
            >
              {t('nav.contato')}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <p className="font-body text-[10px] text-white/20">&copy; 2024-2026 AFC Paulista</p>
            <button
              onClick={() => navigate('/privacidade')}
              className="font-body text-[10px] text-white/30 hover:text-[#D4A017] transition-colors"
            >
              {t('footer.privacidade')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
