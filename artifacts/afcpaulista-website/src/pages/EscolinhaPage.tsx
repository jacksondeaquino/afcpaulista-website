import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Escolinha from '../sections/Escolinha'

export default function EscolinhaPage() {
  const { t } = useTranslation()
  return (
    <>
      {/* Imagem de destaque */}
      <div className="relative w-full h-[40vh] min-h-[280px] overflow-hidden">
        <img
          src="/images/escolinha-kids.jpg"
          alt="Escolinha AFC Paulista - Sub 7 ao Sub 13"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/70 to-[#0A0A0A]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/40" />
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A017] to-transparent" />
      </div>

      <PageHeader
        label={t('escolinha.label')}
        title={
          <>
            {t('escolinha.title1')}{' '}
            <span className="text-gold-gradient">{t('escolinha.title2')}</span>{' '}
            {t('escolinha.title3')}{' '}
            <span className="text-gold-gradient">{t('escolinha.title4')}</span>
          </>
        }
        subtitle={t('escolinha.subtitle')}
      />
      <Escolinha />
    </>
  )
}
