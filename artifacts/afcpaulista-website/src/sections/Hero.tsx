import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ChevronDown, MapPin, Calendar } from 'lucide-react'
import { useScrollTriggerRefresh } from '../hooks/useScrollTriggerRefresh'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const sectionRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)

  useScrollTriggerRefresh(sectionRef)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const showAll = () => {
      section.querySelectorAll<HTMLElement>('.hero-label').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
      if (titleRef.current) {
        titleRef.current.style.opacity = '1'
        titleRef.current.style.transform = 'none'
      }
      if (subtitleRef.current) {
        subtitleRef.current.style.opacity = '1'
        subtitleRef.current.style.transform = 'none'
      }
      if (ctaRef.current) {
        ctaRef.current.style.opacity = '1'
        ctaRef.current.style.transform = 'none'
      }
    }

    let tl: gsap.core.Timeline | null = null
    try {
      const labels = Array.from(section.querySelectorAll<HTMLElement>('.hero-label'))

      tl = gsap.timeline({ delay: 0.3, onInterrupt: showAll })

      if (labels.length > 0) {
        tl.fromTo(
          labels,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
        )
      }

      tl.fromTo(
        titleRef.current,
        { opacity: 0, y: 50, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' },
        labels.length > 0 ? '-=0.5' : 0
      )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1, ease: 'power3.out' },
          '-=0.7'
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          '-=0.5'
        )
    } catch {
      showAll()
    }

    return () => {
      tl?.kill()
      showAll()
    }
  }, [])

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className="relative w-full min-h-screen overflow-hidden flex items-center"
    >
      <div className="absolute inset-0">
        <img
          src="/images/hero-profissional.jpg"
          alt="AFC Paulista"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-[#0A0A0A]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/60" />
      </div>
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(212,160,23,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(212,160,23,0.1) 0%, transparent 40%)`,
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 pt-24 pb-16 w-full">
        <div className="max-w-2xl">
          <div className="hero-label inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/30 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#D4A017] animate-pulse" />
            <span className="font-body text-xs uppercase tracking-[0.15em] text-[#D4A017]">
              {t('hero.badge')}
            </span>
          </div>

          <h1
            ref={titleRef}
            className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white uppercase leading-[0.95] tracking-[0.02em]"
          >
            {t('hero.title1')}
            <br />
            <span className="text-gold-gradient gold-glow">{t('hero.title2')}</span>
          </h1>

          <div ref={subtitleRef} className="mt-8 space-y-4">
            <p className="font-body text-lg text-white/80 leading-relaxed max-w-lg">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-white/60">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-[#D4A017]" />
                <span className="font-body text-sm">{t('hero.location')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-[#D4A017]" />
                <span className="font-body text-sm">{t('hero.opening')}</span>
              </div>
            </div>
          </div>

          <div ref={ctaRef} className="mt-10 flex flex-wrap gap-4">
            <button
              onClick={() => navigate('/escolinha')}
              className="btn-gold font-body text-sm uppercase tracking-[0.06em] px-8 py-4 rounded-full"
            >
              {t('hero.cta1')}
            </button>
            <button
              onClick={() => navigate('/avaliacao-video')}
              className="font-body text-sm uppercase tracking-[0.06em] border border-[#D4A017]/50 text-[#D4A017] px-8 py-4 rounded-full hover:bg-[#D4A017]/10 transition-all duration-300"
            >
              {t('hero.cta2')}
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <span className="font-body text-[10px] uppercase tracking-[0.15em] text-white/40">
          {t('hero.scroll')}
        </span>
        <ChevronDown className="text-[#D4A017] animate-bounce" size={20} />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent" />
    </section>
  )
}
