import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Patrocinio from '../sections/Patrocinio'

export default function PatrocinioPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('patrocinio.label')}
        title={
          <>
            {t('patrocinio.title1')}{' '}
            <span className="text-gold-gradient">{t('patrocinio.title2')}</span>
          </>
        }
        subtitle={t('patrocinio.subtitle')}
      />
      <Patrocinio />
    </>
  )
}
