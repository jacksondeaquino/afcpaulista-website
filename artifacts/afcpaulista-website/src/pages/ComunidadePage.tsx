import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Comunidade from '../sections/Comunidade'

export default function ComunidadePage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('comunidade.label')}
        title={
          <>
            {t('comunidade.title1')}{' '}
            <span className="text-gold-gradient">{t('comunidade.title2')}</span>
          </>
        }
        subtitle={t('comunidade.subtitle')}
      />
      <Comunidade />
    </>
  )
}
