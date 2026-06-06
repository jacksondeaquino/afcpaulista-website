import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'
import Cadastro from '../sections/Cadastro'

export default function CadastroPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader
        label={t('cadastro.label')}
        title={
          <>
            {t('cadastro.title1')}{' '}
            <span className="text-gold-gradient">{t('cadastro.title2')}</span>
          </>
        }
        subtitle={t('cadastro.subtitle')}
      />
      <Cadastro />
    </>
  )
}
