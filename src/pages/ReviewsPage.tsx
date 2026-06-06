import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Reviews from '../sections/Reviews'

export default function ReviewsPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('reviews.label')}
        title={
          <>
            {t('reviews.title1')} <span className="text-gold-gradient">{t('reviews.title2')}</span>
          </>
        }
        subtitle={t('reviews.subtitle')}
      />
      <Reviews />
    </>
  )
}
