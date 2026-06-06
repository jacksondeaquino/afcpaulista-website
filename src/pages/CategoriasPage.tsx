import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Categorias from '../sections/Categorias'

export default function CategoriasPage() {
  const { t } = useTranslation()
  return (
    <>
      {/* Imagem de destaque */}
      <div className="relative w-full h-[40vh] min-h-[280px] overflow-hidden">
        <img
          src="/images/hero-profissional.jpg"
          alt="Categorias de Base AFC Paulista"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/70 to-[#0A0A0A]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/40" />
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent" />
      </div>

      <PageHeader
        label={t('categorias.label')}
        title={
          <>
            {t('categorias.title1')}{' '}
            <span className="text-gold-gradient">{t('categorias.title2')}</span>
          </>
        }
        subtitle={t('categorias.subtitle')}
      />
      <Categorias />
    </>
  )
}
