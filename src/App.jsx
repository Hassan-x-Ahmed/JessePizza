import Footer from './components/Footer.jsx'
import HeroBanner from './components/HeroBanner.jsx'
import Navbar from './components/Navbar.jsx'
import { restaurant } from './config/restaurant.js'

export default function App() {
  return (
    <>
      <p className="bg-ink px-4 py-2 text-center text-sm text-paper">
        Concept preview. This is not the official website of {restaurant.name}.
      </p>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4">
        <HeroBanner {...restaurant.hero} />
        <section id="menu" aria-labelledby="menu-heading" className="border-t border-rule py-8">
          <h2 id="menu-heading" className="font-display text-3xl font-bold">
            Menu
          </h2>
          <p className="mt-2">Our online menu is not available yet.</p>
        </section>
        <section aria-labelledby="order-heading" className="border-t border-rule py-8">
          <h2 id="order-heading" className="font-display text-3xl font-bold">
            My order
          </h2>
          <p className="mt-2">Online ordering is not available yet.</p>
        </section>
      </main>
      <Footer />
    </>
  )
}
