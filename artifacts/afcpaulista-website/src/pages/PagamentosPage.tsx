import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Pagamentos from '../sections/Pagamentos'

export default function PagamentosPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('pagamentos.label')}
        title={
          <>
            {t('pagamentos.title1')}{' '}
            <span className="text-gold-gradient">{t('pagamentos.title2')}</span>
          </>
        }
        subtitle={t('pagamentos.subtitle')}
      />
      <Pagamentos />
    </>
  )
}
