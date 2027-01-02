import { useEffect, useLayoutEffect, useState } from 'react'
import RestaurantPage from './pages/RestaurantPage.jsx'
import { restaurant } from './config/restaurant.js'
import Footer from './components/layout/Footer.jsx'
import CartProvider from './context/CartProvider.jsx'
import Navbar from './components/layout/Navbar.jsx'
import HomePage from './pages/HomePage.jsx'
import AdminDashboard from './components/admin/AdminDashboard.jsx'

const showAdmin = import.meta.env.DEV || import.meta.env.MODE === 'classroom'

function readPage() {
  const key = window.location.hash.slice(1)
  if (showAdmin && key === 'admin') return 'admin'
  return key === 'specials' || key === 'catering' ? key : null
}

export default function App() {
  const [page, setPage] = useState(readPage)
  const admin = page === 'admin'
  // Classroom access is protected by server/classroom.cjs.
  function switchPortal(hash) {
    window.history.replaceState(null, '', hash)
    setPage(readPage())
  }

  useEffect(() => {
    const change = () => setPage(readPage())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  useLayoutEffect(() => {
    if (admin) {
      document.title = 'Admin | ' + restaurant.name
      document.getElementById('admin-title')?.focus()
      document.getElementById('top')?.scrollIntoView?.({ behavior: 'instant' })
      return
    }
    const label = page === 'specials' ? 'Daily Specials' : 'Catering'
    document.title = (page ? label + ' | ' : '') + restaurant.name + ' · Lockport, NY'
    const target = document.getElementById(page || window.location.hash.slice(1))
    target?.focus({ preventScroll: true })
    const anchor = page ? document.getElementById('top') : target
    anchor?.scrollIntoView?.({ behavior: 'instant' })
  }, [page, admin])

  return (
    <CartProvider>
      <div id="top">
        {/* Cart upar rehne se items bachay rehte hain. Wapas aane par menu dobara load hota hai. */}
        {admin ? (
          <AdminDashboard onBack={() => switchPortal('#menu')} />
        ) : (
          <>
            <a className="skip-link" href={page ? '#' + page : '#menu'}>{page ? 'Skip to content' : 'Skip to menu'}</a>
            <Navbar page={page} onAdmin={showAdmin ? () => switchPortal('#admin') : null} />
            {page ? <RestaurantPage page={page} /> : <HomePage />}
            <Footer />
          </>
        )}
      </div>
    </CartProvider>
  )
}
