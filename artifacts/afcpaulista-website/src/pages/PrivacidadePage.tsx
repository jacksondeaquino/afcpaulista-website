import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Privacidade from '../sections/Privacidade'

export default function PrivacidadePage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('privacidade.label')}
        title={
          <>
            {t('privacidade.title1')}{' '}
            <span className="text-gold-gradient">{t('privacidade.title2')}</span>
          </>
        }
        subtitle={t('privacidade.subtitle')}
      />
      <Privacidade />
    </>
  )
}
