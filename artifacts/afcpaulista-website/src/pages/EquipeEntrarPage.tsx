import { useEffect } from 'react'
import { SignIn } from '@clerk/react'
import { basePath } from '../clerk'

export default function EquipeEntrarPage() {
  useEffect(() => {
    document.title = 'Entrar — Área da Equipe'
  }, [])

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <SignIn
        routing="path"
        path={`${basePath}/equipe/entrar`}
        signUpUrl={`${basePath}/equipe/cadastro`}
      />
    </div>
  )
}
