import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Star, Quote, ChevronLeft, ChevronRight, Send } from 'lucide-react'

interface Review {
  nome: string
  role: string
  texto: string
  estrelas: number
  data: string
}

const reviewsIniciais: Review[] = [
  {
    nome: 'Roberto Silva',
    role: 'Pai do Lucas, Sub 9',
    texto:
      'Meu filho chegou tímido e sem confiança. Em 3 meses na escolinha do AFC Paulista, ele se transformou. Agora acorda cedo aos sábados só pra não perder o treino. A dedicação dos treinadores é impressionante.',
    estrelas: 5,
    data: 'Maio 2026',
  },
  {
    nome: 'Maria Fernanda',
    role: 'Mãe do Pedro, Sub 12',
    texto:
      'Como mãe, minha maior preocupação era a segurança e o cuidado com meu filho. No AFC Paulista, ele é tratado como família. Recebo fotos dos treinos, a alimentação é de qualidade e o carinho é verdadeiro.',
    estrelas: 5,
    data: 'Abril 2026',
  },
  {
    nome: 'Carlos Eduardo',
    role: 'Pai do João, Sub 15',
    texto:
      'Meu filho está no alojamento e a evolução dele é visível. Não só no futebol, mas como pessoa. A disciplina, o respeito e a rotina que ele aprendeu aqui mudaram nossa relação em casa.',
    estrelas: 5,
    data: 'Maio 2026',
  },
  {
    nome: 'Ana Paula',
    role: 'Mãe da Isabela, Sub 7',
    texto:
      'Minha filha é a única menina na turma dela e foi recebida com muito carinho. O ambiente é inclusivo e acolhedor. Ela ama os treinos e já fez amizades pra vida toda.',
    estrelas: 5,
    data: 'Maio 2026',
  },
  {
    nome: 'Fernando Gomes',
    role: 'Pai do Matheus, Sub 17',
    texto:
      'Sou patrocinador e pai de atleta. O clube é transparente com os recursos e realmente investe nos meninos. Ver o desenvolvimento dos garotos é a maior recompensa. Parabéns à diretoria!',
    estrelas: 5,
    data: 'Maio 2026',
  },
  {
    nome: 'Patrícia Lima',
    role: 'Mãe do Rafael, Sub 10',
    texto:
      'O valor da escolinha é justo e o kit que recebemos tem qualidade profissional. Meu filho se sente parte de algo maior. O clube realmente cumpre o que promete: família e futebol.',
    estrelas: 5,
    data: 'Abril 2026',
  },
]

export default function Reviews() {
  const { t } = useTranslation()
  const [reviews] = useState<Review[]>(reviewsIniciais)
  const [currentPage, setCurrentPage] = useState(0)
  const reviewsPerPage = 3
  const totalPages = Math.ceil(reviews.length / reviewsPerPage)

  const currentReviews = reviews.slice(
    currentPage * reviewsPerPage,
    (currentPage + 1) * reviewsPerPage
  )

  return (
    <section id="reviews" className="relative w-full bg-[#0A0A0A] py-24 md:py-32">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 mb-4">
            <Star className="text-[#D4A017]" size={16} fill="#D4A017" />
            <span className="font-body text-xs uppercase tracking-[0.2em] text-[#D4A017]">
              {t('reviews.label')}
            </span>
            <Star className="text-[#D4A017]" size={16} fill="#D4A017" />
          </div>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-white uppercase leading-[1]">
            {t('reviews.title1')} <span className="text-gold-gradient">{t('reviews.title2')}</span>
          </h2>
          <p className="font-body text-base text-white/60 mt-6 max-w-2xl mx-auto">
            {t('reviews.subtitle')}
          </p>
        </div>

        {/* Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {currentReviews.map((review, i) => (
            <div
              key={i}
              className="relative p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-[#D4A017]/30 transition-all duration-500 flex flex-col"
            >
              <Quote className="text-[#D4A017]/30 mb-4" size={32} />

              <p className="font-body text-sm text-white/70 leading-relaxed flex-1 mb-6">
                "{review.texto}"
              </p>

              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, s) => (
                  <Star
                    key={s}
                    size={14}
                    className={s < review.estrelas ? 'text-[#D4A017]' : 'text-white/20'}
                    fill={s < review.estrelas ? '#D4A017' : 'transparent'}
                  />
                ))}
              </div>

              <div className="border-t border-white/[0.06] pt-4">
                <p className="font-display text-sm uppercase tracking-[0.04em] text-white">
                  {review.nome}
                </p>
                <p className="font-body text-xs text-[#D4A017]">{review.role}</p>
                <p className="font-body text-[10px] text-white/30 mt-1">{review.data}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mb-12">
            <button
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center text-white/50 hover:bg-[#D4A017]/20 hover:text-[#D4A017] transition-all disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="font-body text-xs text-white/40">
              {currentPage + 1} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center text-white/50 hover:bg-[#D4A017]/20 hover:text-[#D4A017] transition-all disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* CTA to WhatsApp */}
        <div className="text-center">
          <p className="font-body text-sm text-white/40 mb-4">{t('reviews.cta_text')}</p>
          <a
            href="https://wa.me/5511947408876?text=Olá! Gostaria de deixar meu depoimento sobre o AFC Paulista."
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex items-center gap-2 font-body text-sm uppercase tracking-[0.06em] px-8 py-4 rounded-full"
          >
            <Send size={16} />
            {t('reviews.cta_button')}
          </a>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 divider-gold" />
    </section>
  )
}
