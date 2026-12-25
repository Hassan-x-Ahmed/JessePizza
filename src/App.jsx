import { useEffect, useLayoutEffect, useState } from 'react'
import RestaurantPage from './pages/RestaurantPage.jsx'
import { restaurant } from './config/restaurant.js'
import Footer from './components/layout/Footer.jsx'
import CartProvider from './context/CartProvider.jsx'
import Navbar from './components/layout/Navbar.jsx'
import HomePage from './pages/HomePage.jsx'

function readPage() {
  const key = window.location.hash.slice(1)
  return key === 'specials' || key === 'catering' ? key : null
}

export default function App() {
  const [page, setPage] = useState(readPage)
  useEffect(() => {
    const change = () => setPage(readPage())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  useLayoutEffect(() => {
    const label = page === 'specials' ? 'Daily Specials' : 'Catering'
    document.title = (page ? label + ' | ' : '') + restaurant.name + ' · Lockport, NY'
    const target = document.getElementById(page || window.location.hash.slice(1))
    target?.focus({ preventScroll: true })
    const anchor = page ? document.getElementById('top') : target
    anchor?.scrollIntoView?.({ behavior: 'instant' })
  }, [page])

  return (
    <CartProvider>
      <div id="top">
        <a className="skip-link" href={page ? '#' + page : '#menu'}>{page ? 'Skip to content' : 'Skip to menu'}</a>
        <Navbar page={page} />
        {page ? <RestaurantPage page={page} /> : <HomePage />}
        <Footer />
      </div>
    </CartProvider>
  )
}
