import { useEffect } from 'react'
import { SignUp } from '@clerk/react'
import { basePath } from '../clerk'

export default function EquipeCadastroPage() {
  useEffect(() => {
    document.title = 'Criar conta — Área da Equipe'
  }, [])

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <SignUp
        routing="path"
        path={`${basePath}/equipe/cadastro`}
        signInUrl={`${basePath}/equipe/entrar`}
      />
    </div>
  )
}
