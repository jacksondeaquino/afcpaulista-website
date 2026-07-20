import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'

const HomePage = lazy(() => import('./pages/HomePage'))
const ClubePage = lazy(() => import('./pages/ClubePage'))
const EscolinhaPage = lazy(() => import('./pages/EscolinhaPage'))
const CategoriasPage = lazy(() => import('./pages/CategoriasPage'))
const AlojamentoPage = lazy(() => import('./pages/AlojamentoPage'))
const MetodologiaPage = lazy(() => import('./pages/MetodologiaPage'))
const PatrocinioPage = lazy(() => import('./pages/PatrocinioPage'))
const PagamentosPage = lazy(() => import('./pages/PagamentosPage'))
const AvaliacaoVideoPage = lazy(() => import('./pages/AvaliacaoVideoPage'))
const CadastroPage = lazy(() => import('./pages/CadastroPage'))
const ComunidadePage = lazy(() => import('./pages/ComunidadePage'))
const DoacoesPage = lazy(() => import('./pages/DoacoesPage'))
const GaleriaPage = lazy(() => import('./pages/GaleriaPage'))
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'))
const PrivacidadePage = lazy(() => import('./pages/PrivacidadePage'))
const ContatoPage = lazy(() => import('./pages/ContatoPage'))
const EquipeInscricoesPage = lazy(() => import('./pages/EquipeInscricoesPage'))
const EquipeEntrarPage = lazy(() => import('./pages/EquipeEntrarPage'))
const EquipeCadastroPage = lazy(() => import('./pages/EquipeCadastroPage'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/clube" element={<ClubePage />} />
        <Route path="/escolinha" element={<EscolinhaPage />} />
        <Route path="/categorias" element={<CategoriasPage />} />
        <Route path="/alojamento" element={<AlojamentoPage />} />
        <Route path="/metodologia" element={<MetodologiaPage />} />
        <Route path="/patrocinio" element={<PatrocinioPage />} />
        <Route path="/pagamentos" element={<PagamentosPage />} />
        <Route path="/avaliacao-video" element={<AvaliacaoVideoPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/comunidade" element={<ComunidadePage />} />
        <Route path="/doacoes" element={<DoacoesPage />} />
        <Route path="/galeria" element={<GaleriaPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/privacidade" element={<PrivacidadePage />} />
        <Route path="/contato" element={<ContatoPage />} />
        <Route path="/equipe/inscricoes" element={<EquipeInscricoesPage />} />
        <Route path="/equipe/entrar/*" element={<EquipeEntrarPage />} />
        <Route path="/equipe/cadastro/*" element={<EquipeCadastroPage />} />
      </Route>
    </Routes>
  )
}
