import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Alojamento from '../sections/Alojamento'

export default function AlojamentoPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('alojamento.label')}
        title={
          <>
            {t('alojamento.title1')}{' '}
            <span className="text-gold-gradient">{t('alojamento.title2')}</span>
          </>
        }
        subtitle={t('alojamento.description')}
      />
      <Alojamento />
    </>
  )
}
