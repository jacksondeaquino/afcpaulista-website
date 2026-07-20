import type { ReactNode } from 'react'
import { ClerkProvider } from '@clerk/react'
import { publishableKeyFromHost } from '@clerk/react/internal'
import { dark } from '@clerk/themes'
import { useNavigate } from 'react-router-dom'

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
)

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL

export const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || '/' : path
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY')
}

const clerkAppearance = {
  theme: dark,
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/images/galeria/logo-oficial.jpg`,
  },
  variables: {
    colorPrimary: '#D4A017',
    colorForeground: '#ffffff',
    colorMutedForeground: 'rgba(255,255,255,0.55)',
    colorDanger: '#f87171',
    colorBackground: '#111111',
    colorInput: 'rgba(255,255,255,0.05)',
    colorInputForeground: '#ffffff',
    colorNeutral: '#ffffff',
    fontFamily: "'Inter', sans-serif",
    borderRadius: '0.5rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'bg-[#111111] rounded-2xl w-[440px] max-w-full overflow-hidden border border-white/10',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: 'text-white',
    headerSubtitle: 'text-white/60',
    socialButtonsBlockButtonText: 'text-white',
    formFieldLabel: 'text-white/80',
    footerActionLink: 'text-[#D4A017] hover:text-[#e0b02e]',
    footerActionText: 'text-white/50',
    dividerText: 'text-white/40',
    logoImage: 'rounded-full',
    formButtonPrimary: 'bg-[#D4A017] hover:bg-[#e0b02e] text-black font-semibold',
    formFieldInput: 'bg-white/5 border-white/10 text-white',
  },
}

export function AppClerkProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/equipe/entrar`}
      signUpUrl={`${basePath}/equipe/cadastro`}
      localization={{
        signIn: {
          start: {
            title: 'Área da Equipe',
            subtitle: 'Entre com a sua conta para acessar as inscrições',
          },
        },
        signUp: {
          start: {
            title: 'Criar conta da equipe',
            subtitle: 'Crie a sua conta — o acesso é liberado pela coordenação',
          },
        },
      }}
      routerPush={(to) => navigate(stripBase(to))}
      routerReplace={(to) => navigate(stripBase(to), { replace: true })}
    >
      {children}
    </ClerkProvider>
  )
}
