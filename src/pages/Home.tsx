import Navigation from '../sections/Navigation'
import Hero from '../sections/Hero'
import Sobre from '../sections/Sobre'
import Stats from '../sections/Stats'
import Escolinha from '../sections/Escolinha'
import Categorias from '../sections/Categorias'
import Alojamento from '../sections/Alojamento'
import Metodologia from '../sections/Metodologia'
import Patrocinio from '../sections/Patrocinio'
import Cadastro from '../sections/Cadastro'
import AvaliacaoVideo from '../sections/AvaliacaoVideo'
import Pagamentos from '../sections/Pagamentos'
import Contato from '../sections/Contato'
import Footer from '../sections/Footer'

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#0A0A0A]">
      <Navigation />
      <main>
        <Hero />
        <Stats />
        <Sobre />
        <Escolinha />
        <Categorias />
        <Alojamento />
        <Metodologia />
        <Patrocinio />
        <Cadastro />
        <AvaliacaoVideo />
        <Pagamentos />
        <Contato />
      </main>
      <Footer />
    </div>
  )
}
