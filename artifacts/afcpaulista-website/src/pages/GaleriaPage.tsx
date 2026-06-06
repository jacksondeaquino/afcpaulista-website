import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Galeria from '../sections/Galeria'

export default function GaleriaPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('galeria.label')}
        title={
          <>
            {t('galeria.title1')} <span className="text-gold-gradient">{t('galeria.title2')}</span>
          </>
        }
        subtitle={t('galeria.subtitle')}
      />
      <Galeria />
    </>
  )
}
