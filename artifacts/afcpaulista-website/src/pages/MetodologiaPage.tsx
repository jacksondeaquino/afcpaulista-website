import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Metodologia from '../sections/Metodologia'

export default function MetodologiaPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('metodologia.label')}
        title={
          <>
            {t('metodologia.title1')}{' '}
            <span className="text-gold-gradient">{t('metodologia.title2')}</span>
          </>
        }
        subtitle={t('metodologia.subtitle')}
      />
      <Metodologia />
    </>
  )
}
