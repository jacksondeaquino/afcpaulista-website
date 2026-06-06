import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Contato from '../sections/Contato'

export default function ContatoPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('contato.label')}
        title={
          <>
            {t('contato.title1')} <span className="text-gold-gradient">{t('contato.title2')}</span>
          </>
        }
        subtitle={t('contato.subtitle')}
      />
      <Contato />
    </>
  )
}
