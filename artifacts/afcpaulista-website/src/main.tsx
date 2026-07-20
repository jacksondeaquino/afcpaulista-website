import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './i18n'
import App from './App'
import { AppClerkProvider } from './clerk'
import './index.css'

const queryClient = new QueryClient()

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={basename}>
        <AppClerkProvider>
          <App />
        </AppClerkProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
)
