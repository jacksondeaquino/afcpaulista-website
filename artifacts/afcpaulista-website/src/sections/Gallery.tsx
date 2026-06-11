import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const galleryImages = [
  {
    src: '/images/gym-hero.jpg',
    title: 'Vista Geral da Academia',
    category: 'Interior',
  },
  {
    src: '/images/gym-strength.jpg',
    title: 'Área de Musculação',
    category: 'Força',
  },
  {
    src: '/images/gym-cardio.jpg',
    title: 'Zona de Cardio',
    category: 'Cardio',
  },
  {
    src: '/images/gym-exterior.jpg',
    title: 'Fachada com Vidro',
    category: 'Exterior',
  },
  {
    src: '/images/gym-veranda.jpg',
    title: 'Área de Alongamento',
    category: 'Bem-estar',
  },
  {
    src: '/images/gym-reception.jpg',
    title: 'Recepção e Entrada',
    category: 'Recepção',
  },
  {
    src: '/images/gym-layout.jpg',
    title: 'Planta Baixa do Projeto',
    category: 'Layout',
  },
  {
    src: '/images/frame_001.jpg',
    title: 'Estado Atual - Entrada',
    category: 'Antes',
  },
]

const categories = ['Todas', 'Interior', 'Exterior', 'Layout', 'Antes']

export default function Gallery() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const [activeCategory, setActiveCategory] = useState('Todas')

  const filteredImages =
    activeCategory === 'Todas'
      ? galleryImages
      : galleryImages.filter((img) => img.category === activeCategory)

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gallery-title',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.gallery-title', start: 'top 85%' },
        }
      )

      gsap.utils.toArray<HTMLElement>('.gallery-item').forEach((item, i) => {
        gsap.fromTo(
          item,
          { opacity: 0, y: 40, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            delay: i * 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: item, start: 'top 92%' },
          }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [filteredImages])

  const nextImage = () => {
    if (selectedImage === null) return
    setSelectedImage((selectedImage + 1) % filteredImages.length)
  }

  const prevImage = () => {
    if (selectedImage === null) return
    setSelectedImage((selectedImage - 1 + filteredImages.length) % filteredImages.length)
  }

  return (
    <section id="galeria" ref={sectionRef} className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="gallery-title flex flex-col md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <span className="font-body text-xs tracking-[0.15em] text-[#00E5FF] uppercase">
              Galeria do Projeto
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-white uppercase mt-4 leading-[1]">
              Cada <span className="text-[#FF0080] neon-glow-magenta">Detalhe</span>
            </h2>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mt-6 md:mt-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`font-body text-xs uppercase tracking-[0.06em] px-4 py-2 rounded-full transition-all duration-300 ${
                  cat === activeCategory
                    ? 'bg-[#FF0080] text-white'
                    : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Masonry grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredImages.map((image, idx) => (
            <div
              key={image.src}
              className={`gallery-item group relative overflow-hidden rounded-xl cursor-pointer ${
                idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
              onClick={() => setSelectedImage(idx)}
            >
              <div
                className={`relative overflow-hidden ${idx === 0 ? 'aspect-[2/1]' : 'aspect-square'}`}
              >
                <img
                  src={image.src}
                  alt={image.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                  decoding="async"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Expand icon */}
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                  <Maximize2 className="text-white" size={18} />
                </div>

                {/* Title */}
                <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="font-body text-[10px] uppercase tracking-[0.1em] text-[#00E5FF]">
                    {image.category}
                  </span>
                  <h3 className="font-display text-xl text-white uppercase mt-1">{image.title}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {selectedImage !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={() => setSelectedImage(null)}
        >
          {/* Close button */}
          <button
            className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors z-10"
            onClick={() => setSelectedImage(null)}
          >
            <X className="text-white" size={24} />
          </button>

          {/* Prev button */}
          <button
            className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors z-10"
            onClick={(e) => {
              e.stopPropagation()
              prevImage()
            }}
          >
            <ChevronLeft className="text-white" size={24} />
          </button>

          {/* Next button */}
          <button
            className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors z-10"
            onClick={(e) => {
              e.stopPropagation()
              nextImage()
            }}
          >
            <ChevronRight className="text-white" size={24} />
          </button>

          {/* Image */}
          <div className="max-w-[90vw] max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
            <img
              src={filteredImages[selectedImage].src}
              alt={filteredImages[selectedImage].title}
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
            />
            <div className="text-center mt-4">
              <span className="font-body text-xs uppercase tracking-[0.1em] text-[#00E5FF]">
                {filteredImages[selectedImage].category}
              </span>
              <h3 className="font-display text-2xl text-white uppercase mt-1">
                {filteredImages[selectedImage].title}
              </h3>
            </div>
          </div>
        </div>
      )}

      {/* Neon line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF0080]/30 to-transparent" />
    </section>
  )
}
