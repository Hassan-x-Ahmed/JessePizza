import { restaurant } from '../config/restaurant.js'

export default function Navbar() {
  return (
    <header className="border-b border-rule">
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <a href="#top" className="flex min-h-11 items-center gap-2 font-display text-xl font-bold text-tomato">
          <img src="/mark.svg" alt="" width="36" height="36" />
          {restaurant.name}
        </a>
        <a href="#menu" className="flex min-h-11 items-center px-2 font-semibold underline underline-offset-4">
          Menu
        </a>
      </nav>
    </header>
  )
}
