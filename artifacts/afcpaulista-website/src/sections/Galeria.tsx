import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Building2,
  Wrench,
  Users,
  Award,
  Shirt,
  Dumbbell,
} from 'lucide-react'
import {
  useScrollTriggerRefresh,
  revealInViewportOnMount,
  killScrollTriggersFor,
} from '../hooks/useScrollTriggerRefresh'

gsap.registerPlugin(ScrollTrigger)

interface Photo {
  src: string
  title: string
  category: string
}

export default function Galeria() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState('all')
  const [lightbox, setLightbox] = useState<number | null>(null)

  useScrollTriggerRefresh(sectionRef)

  const categories = [
    { key: 'all', icon: Grid3X3 },
    { key: 'athletes', icon: Shirt },
    { key: 'training', icon: Dumbbell },
    { key: 'structure', icon: Building2 },
    { key: 'reform', icon: Wrench },
    { key: 'identity', icon: Award },
    { key: 'board', icon: Users },
  ]

  const photos: Photo[] = [
    {
      src: '/images/galeria/atleta-camisa-1.jpg',
      title: t('galeria.photos.atleta_camisa_1'),
      category: 'athletes',
    },
    {
      src: '/images/galeria/atleta-camisa-2.jpg',
      title: t('galeria.photos.atleta_camisa_2'),
      category: 'athletes',
    },
    {
      src: '/images/galeria/atleta-comissao.jpg',
      title: t('galeria.photos.atleta_comissao'),
      category: 'athletes',
    },
    {
      src: '/images/galeria/atleta-boas-vindas.jpg',
      title: t('galeria.photos.atleta_boas_vindas'),
      category: 'athletes',
    },
    {
      src: '/images/galeria/treino-campo-1.jpg',
      title: t('galeria.photos.treino_campo_1'),
      category: 'training',
    },
    {
      src: '/images/galeria/treino-campo-2.jpg',
      title: t('galeria.photos.treino_campo_2'),
      category: 'training',
    },
    {
      src: '/images/galeria/presidente-camisa.jpg',
      title: t('galeria.photos.presidente_camisa'),
      category: 'board',
    },
    {
      src: '/images/galeria/uniformes-novos.jpg',
      title: t('galeria.photos.uniformes_novos'),
      category: 'identity',
    },
    {
      src: '/images/galeria/banners-entrada.jpg',
      title: t('galeria.photos.banners_entrada'),
      category: 'identity',
    },
    {
      src: '/images/galeria/quadro-escudo-1.jpg',
      title: t('galeria.photos.quadro_escudo_1'),
      category: 'identity',
    },
    {
      src: '/images/galeria/quadro-escudo-2.jpg',
      title: t('galeria.photos.quadro_escudo_2'),
      category: 'identity',
    },
    {
      src: '/images/galeria/flyer-avaliacoes.jpg',
      title: t('galeria.photos.flyer_avaliacoes'),
      category: 'identity',
    },
    {
      src: '/images/galeria/flyer-5-dias.jpg',
      title: t('galeria.photos.flyer_5_dias'),
      category: 'identity',
    },
    {
      src: '/images/galeria/flyer-sonho.jpg',
      title: t('galeria.photos.flyer_sonho'),
      category: 'identity',
    },
    {
      src: '/images/galeria/flyer-captadores.jpg',
      title: t('galeria.photos.flyer_captadores'),
      category: 'identity',
    },
    {
      src: '/images/galeria/flyer-fotos-avaliacao.jpg',
      title: t('galeria.photos.flyer_fotos_avaliacao'),
      category: 'identity',
    },
    {
      src: '/images/galeria/logo-oficial.jpg',
      title: t('galeria.photos.logo_oficial'),
      category: 'identity',
    },
    {
      src: '/images/galeria/logo-parede.jpg',
      title: t('galeria.photos.logo_parede'),
      category: 'identity',
    },
    { src: '/images/galeria/bola.jpg', title: t('galeria.photos.bola'), category: 'identity' },
    {
      src: '/images/galeria/varanda.jpg',
      title: t('galeria.photos.varanda'),
      category: 'structure',
    },
    {
      src: '/images/galeria/piscina.jpg',
      title: t('galeria.photos.piscina'),
      category: 'structure',
    },
    {
      src: '/images/galeria/cozinha.jpg',
      title: t('galeria.photos.cozinha'),
      category: 'structure',
    },
    { src: '/images/galeria/salao.jpg', title: t('galeria.photos.salao'), category: 'structure' },
    {
      src: '/images/galeria/area-externa.jpg',
      title: t('galeria.photos.area_externa'),
      category: 'structure',
    },
    { src: '/images/galeria/banco.jpg', title: t('galeria.photos.banco'), category: 'structure' },
    {
      src: '/images/galeria/quarto-reforma.jpg',
      title: t('galeria.photos.quarto_reforma'),
      category: 'reform',
    },
    {
      src: '/images/galeria/reforma-banheiro.jpg',
      title: t('galeria.photos.reforma_banheiro'),
      category: 'reform',
    },
    { src: '/images/galeria/paredes.jpg', title: t('galeria.photos.paredes'), category: 'reform' },
    {
      src: '/images/galeria/quarto-tinta.jpg',
      title: t('galeria.photos.quarto_tinta'),
      category: 'reform',
    },
    {
      src: '/images/galeria/reforma-externa.jpg',
      title: t('galeria.photos.reforma_externa'),
      category: 'reform',
    },
    {
      src: '/images/galeria/fundacao.jpg',
      title: t('galeria.photos.fundacao'),
      category: 'reform',
    },
    { src: '/images/galeria/terreno.jpg', title: t('galeria.photos.terreno'), category: 'reform' },
    { src: '/images/galeria/cacamba.jpg', title: t('galeria.photos.cacamba'), category: 'reform' },
    {
      src: '/images/galeria/area-verde.jpg',
      title: t('galeria.photos.area_verde'),
      category: 'reform',
    },
    {
      src: '/images/galeria/diretoria-4.jpg',
      title: t('galeria.photos.diretoria_4'),
      category: 'board',
    },
    {
      src: '/images/galeria/diretoria-3.jpg',
      title: t('galeria.photos.diretoria_3'),
      category: 'board',
    },
  ]

  const filteredPhotos = filter === 'all' ? photos : photos.filter((p) => p.category === filter)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const showAll = () => {
      section.querySelectorAll<HTMLElement>('.gal-card').forEach((el) => {
        el.style.opacity = '1'
        el.style.transform = 'none'
      })
    }

    let ctx: gsap.Context | null = null
    let disposeObserver: () => void = () => {}
    try {
      ctx = gsap.context(() => {
        const grid = section.querySelector<HTMLElement>('.gal-grid')
        const cards = Array.from(section.querySelectorAll<HTMLElement>('.gal-card'))

        if (cards.length > 0) {
          const trigger = grid ?? cards[0]
          gsap.fromTo(
            cards,
            { opacity: 0, scale: 0.9 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.5,
              stagger: 0.05,
              ease: 'power3.out',
              scrollTrigger: { trigger, start: 'top 95%', once: true },
            }
          )

          disposeObserver = revealInViewportOnMount([trigger], (el) => {
            killScrollTriggersFor(el)
            showAll()
          })
        }
      }, section)
    } catch {
      showAll()
    }

    return () => {
      disposeObserver()
      ctx?.revert()
      showAll()
    }
  }, [filter])

  const openLightbox = (index: number) => setLightbox(index)
  const closeLightbox = () => setLightbox(null)
  const prevPhoto = () =>
    setLightbox((prev) =>
      prev !== null ? (prev - 1 + filteredPhotos.length) % filteredPhotos.length : null
    )
  const nextPhoto = () =>
    setLightbox((prev) => (prev !== null ? (prev + 1) % filteredPhotos.length : null))

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') prevPhoto()
      if (e.key === 'ArrowRight') nextPhoto()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [filteredPhotos.length])

  return (
    <section id="galeria" ref={sectionRef} className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        {/* Filter buttons */}
        <div
          className="flex overflow-x-auto gap-3 mb-12 pb-2 justify-start sm:justify-center sm:flex-wrap"
          style={{ scrollbarWidth: 'none' }}
        >
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <button
                key={cat.key}
                onClick={() => setFilter(cat.key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-body text-xs uppercase tracking-[0.08em] transition-all duration-300 border ${
                  filter === cat.key
                    ? 'bg-[#D4A017] text-black border-[#D4A017]'
                    : 'bg-white/[0.03] text-white/60 border-white/[0.08] hover:border-[#D4A017]/40 hover:text-white'
                }`}
              >
                <Icon size={14} />
                {t(`galeria.filter.${cat.key}`)}
              </button>
            )
          })}
        </div>

        {/* Photo grid */}
        <div className="gal-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredPhotos.map((photo, i) => (
            <button
              key={photo.src}
              onClick={() => openLightbox(i)}
              className="gal-card group relative aspect-square rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/40 transition-all duration-500"
            >
              <img
                src={photo.src}
                alt={photo.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-4">
                <span className="font-body text-sm text-white">{photo.title}</span>
                <span className="font-body text-[10px] uppercase tracking-[0.1em] text-[#D4A017] mt-1">
                  {t(`galeria.filter.${photo.category}`)}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Count */}
        <p className="text-center font-body text-xs text-white/30 mt-8">
          {filteredPhotos.length} {t('galeria.photos_count')}
        </p>
      </div>

      {/* Lightbox */}
      {lightbox !== null && filteredPhotos[lightbox] && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
          >
            <X size={24} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation()
              prevPhoto()
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation()
              nextPhoto()
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
          >
            <ChevronRight size={24} />
          </button>

          <div
            className="max-w-[90vw] max-h-[85vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={filteredPhotos[lightbox].src}
              alt={filteredPhotos[lightbox].title}
              className="max-w-full max-h-[75vh] object-contain rounded-lg"
            />
            <p className="font-body text-sm text-white/70 mt-4">
              {filteredPhotos[lightbox].title}
              <span className="text-white/30 ml-2">
                {lightbox + 1} / {filteredPhotos.length}
              </span>
            </p>
          </div>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
