import Footer from './components/layout/Footer.jsx'
import CartProvider from './context/CartProvider.jsx'
import Navbar from './components/layout/Navbar.jsx'
import HomePage from './pages/HomePage.jsx'

export default function App() {
  return (
    <CartProvider>
      <div id="top">
        <Navbar />
        <HomePage />
        <Footer />
      </div>
    </CartProvider>
  )
}
