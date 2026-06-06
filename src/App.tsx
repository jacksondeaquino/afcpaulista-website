import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ClubePage from './pages/ClubePage'
import EscolinhaPage from './pages/EscolinhaPage'
import CategoriasPage from './pages/CategoriasPage'
import AlojamentoPage from './pages/AlojamentoPage'
import MetodologiaPage from './pages/MetodologiaPage'
import PatrocinioPage from './pages/PatrocinioPage'
import PagamentosPage from './pages/PagamentosPage'
import AvaliacaoVideoPage from './pages/AvaliacaoVideoPage'
import CadastroPage from './pages/CadastroPage'
import DoacoesPage from './pages/DoacoesPage'
import GaleriaPage from './pages/GaleriaPage'
import ReviewsPage from './pages/ReviewsPage'
import PrivacidadePage from './pages/PrivacidadePage'
import ContatoPage from './pages/ContatoPage'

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
        <Route path="/doacoes" element={<DoacoesPage />} />
        <Route path="/galeria" element={<GaleriaPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/privacidade" element={<PrivacidadePage />} />
        <Route path="/contato" element={<ContatoPage />} />
      </Route>
    </Routes>
  )
}
