import { useState, useRef, useCallback, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const comparisons = [
  {
    id: 1,
    title: 'Vista Principal',
    subtitle: 'Entrada e área de musculação/cardio',
    before: '/images/frame_001.jpg',
    after: '/images/gym-hero.jpg',
  },
  {
    id: 2,
    title: 'Área de Musculação',
    subtitle: 'Equipamentos de força e peso livre',
    before: '/images/frame_005.jpg',
    after: '/images/gym-strength.jpg',
  },
  {
    id: 3,
    title: 'Área de Cardio',
    subtitle: 'Esteiras e bicicletas ergométricas',
    before: '/images/frame_010.jpg',
    after: '/images/gym-cardio.jpg',
  },
  {
    id: 4,
    title: 'Fechamento de Vidro',
    subtitle: 'Fachada moderna com vidro do chão ao teto',
    before: '/images/frame_012.jpg',
    after: '/images/gym-exterior.jpg',
  },
]

function ComparisonSlider({
  before,
  after,
  title,
  subtitle,
}: {
  before: string
  after: string
  title: string
  subtitle: string
}) {
  const [sliderPosition, setSliderPosition] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = clientX - rect.left
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
    setSliderPosition(percentage)
  }, [])

  const handleMouseDown = useCallback(() => setIsDragging(true), [])
  const handleMouseUp = useCallback(() => setIsDragging(false), [])

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) handleMove(e.clientX)
    },
    [isDragging, handleMove]
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      handleMove(e.touches[0].clientX)
    },
    [handleMove]
  )

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false)
    window.addEventListener('mouseup', handleGlobalMouseUp)
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp)
  }, [])

  return (
    <div className="w-full">
      <div className="mb-4">
        <h3 className="font-display text-2xl md:text-3xl text-white uppercase tracking-[0.02em]">
          {title}
        </h3>
        <p className="font-body text-sm text-white/50 mt-1">{subtitle}</p>
      </div>

      <div
        ref={containerRef}
        className="relative w-full aspect-video rounded-xl overflow-hidden select-none"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        style={{ cursor: isDragging ? 'col-resize' : 'col-resize', touchAction: 'none' }}
      >
        {/* Before image (full) */}
        <img
          src={before}
          alt="Antes"
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Before label */}
        <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full">
          <span className="font-body text-xs uppercase tracking-[0.1em] text-white/80">Antes</span>
        </div>

        {/* After image (clipped) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <img
            src={after}
            alt="Depois"
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        </div>

        {/* After label */}
        <div
          className="absolute top-4 bg-[#FF0080]/90 backdrop-blur-sm px-3 py-1.5 rounded-full"
          style={{ left: `calc(${sliderPosition}% + 12px)` }}
        >
          <span className="font-body text-xs uppercase tracking-[0.1em] text-white">Depois</span>
        </div>

        {/* Slider line */}
        <div
          className="absolute top-0 bottom-0 w-[3px] bg-[#FF0080] z-10"
          style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
        >
          {/* Glow effect */}
          <div className="absolute inset-0 w-full bg-[#FF0080] blur-sm opacity-60" />
        </div>

        {/* Slider handle */}
        <div
          className="absolute top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-[#FF0080] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(255,0,128,0.6)]"
          style={{ left: `${sliderPosition}%`, transform: `translate(-50%, -50%)` }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M7 6L3 10L7 14"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M13 6L17 10L13 14"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default function BeforeAfter() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (!sectionRef.current) return
    const showAll = () => {
      sectionRef.current?.querySelectorAll<HTMLElement>('.beforeafter-title').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }
    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.beforeafter-title',
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: sectionRef.current, start: 'top 95%', once: true },
          }
        )
      }, sectionRef)
    } catch {
      showAll()
    }
    return () => {
      ctx?.revert()
      showAll()
    }
  }, [])

  return (
    <section id="projeto" ref={sectionRef} className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="beforeafter-title text-center mb-16">
          <span className="font-body text-xs tracking-[0.15em] text-[#00E5FF] uppercase">
            Antes & Depois
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-white uppercase mt-4 leading-[1]">
            A <span className="text-[#FF0080] neon-glow-magenta">Transformação</span>
          </h2>
          <p className="font-body text-base text-white/60 mt-4 max-w-lg mx-auto">
            Arraste o controle para comparar o espaço original com o projeto final da academia
            fitness.
          </p>
        </div>

        {/* Tab buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {comparisons.map((comp, idx) => (
            <button
              key={comp.id}
              onClick={() => setActiveIndex(idx)}
              className={`font-body text-xs uppercase tracking-[0.06em] px-5 py-2.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'bg-[#FF0080] text-white'
                  : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
              }`}
            >
              {comp.title}
            </button>
          ))}
        </div>

        {/* Active comparison */}
        <div className="animate-fade-up">
          <ComparisonSlider
            before={comparisons[activeIndex].before}
            after={comparisons[activeIndex].after}
            title={comparisons[activeIndex].title}
            subtitle={comparisons[activeIndex].subtitle}
          />
        </div>

        {/* Thumbnail navigation */}
        <div className="flex justify-center gap-4 mt-8">
          {comparisons.map((comp, idx) => (
            <button
              key={comp.id}
              onClick={() => setActiveIndex(idx)}
              className={`relative w-20 h-14 md:w-28 md:h-20 rounded-lg overflow-hidden transition-all duration-300 ${
                idx === activeIndex
                  ? 'ring-2 ring-[#FF0080] ring-offset-2 ring-offset-[#0A0A0A]'
                  : 'opacity-50 hover:opacity-80'
              }`}
            >
              <img src={comp.after} alt={comp.title} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Neon line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00E5FF]/40 to-transparent" />
    </section>
  )
}
