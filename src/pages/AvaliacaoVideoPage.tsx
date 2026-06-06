import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import AvaliacaoVideo from '../sections/AvaliacaoVideo'

export default function AvaliacaoVideoPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('avaliacao_video.label')}
        title={
          <>
            {t('avaliacao_video.title1')}{' '}
            <span className="text-gold-gradient">{t('avaliacao_video.title2')}</span>
          </>
        }
        subtitle={t('avaliacao_video.subtitle')}
      />
      <AvaliacaoVideo />
    </>
  )
}
