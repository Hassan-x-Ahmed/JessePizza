import { useCallback, useRef, useState } from 'react'
import { navLinks, restaurant } from '../../config/restaurant.js'
import { useLocalHours } from '../../hooks/useLocalHours.js'
import { useActiveSection } from '../../hooks/useActiveSection.js'
import { useScrollCompact } from '../../hooks/useScrollCompact.js'
import { MenuIcon, PhoneIcon, PinIcon } from '../common/icons.jsx'
import MobileMenu from './MobileMenu.jsx'
import Wordmark from './Wordmark.jsx'

const sectionIds = ['menu', 'visit']
const leftLinks = navLinks.slice(0, 2)
const rightLinks = navLinks.slice(2)

function NavLinks({ links, activeId }) {
  return links.map((link) => (
    <li key={link.label}>
      <a
        href={link.href}
        aria-current={link.href === `#${activeId}` ? 'location' : undefined}
        className="nav-link inline-flex min-h-11 items-center font-display text-[clamp(1.15rem,1.8vw,1.625rem)] font-bold text-forest hover:text-accent aria-[current]:text-accent"
      >
        {link.label}
      </a>
    </li>
  ))
}

export default function Navbar({ page }) {
  const today = useLocalHours()
  const compact = useScrollCompact()
  const section = useActiveSection(sectionIds, page)
  const activeId = section || page
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <div className="site-header" data-compact={compact}>
      {/* Keeps the page below the fixed header from moving when it compacts. */}
      <div className="site-header-spacer" />

      <header
        className={`site-header__panel fixed inset-x-0 top-0 z-40 bg-paper ${compact ? 'shadow-md shadow-ink/10' : ''}`}
      >
        <div className="site-header__strip bg-forest text-paper">
          <div className="mx-auto flex h-[var(--strip-full)] max-w-[96rem] items-center justify-between px-4 font-sans text-xs font-bold tracking-wider uppercase sm:px-6 sm:text-sm lg:px-12">
            <a href="#visit" className="flex items-center gap-1.5 hover:underline">
              <PinIcon className="size-4" />
              {restaurant.location}
              <span className="hidden border-l border-paper/40 pl-4 ml-2 tracking-normal normal-case xl:inline">
                Regular hours today {today.time}
              </span>
            </a>
            <a
              href={restaurant.phone.href}
              className="relative inline-flex h-full items-center gap-1.5 tracking-normal hover:underline after:absolute after:-inset-x-2 after:top-1/2 after:h-11 after:-translate-y-1/2"
              aria-label={`Call ${restaurant.phone.label}`}
            >
              <PhoneIcon className="size-3.5 sm:size-4" />
              {restaurant.phone.label}
            </a>
          </div>
        </div>

        <div className="mx-auto max-w-[96rem] px-2 sm:px-4 lg:px-6">
          <div className="site-header__bar flex items-center justify-between">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="inline-flex size-11 items-center justify-center rounded-md text-forest hover:bg-forest/10 lg:hidden"
            >
              <MenuIcon />
              <span className="sr-only">Open menu</span>
            </button>

            <nav aria-label="Main" className="hidden w-full items-center justify-between lg:flex">
              <ul className="flex gap-[clamp(1.5rem,3vw,4.5rem)] pl-[1vw]">
                <NavLinks links={leftLinks} activeId={activeId} />
              </ul>
              <ul className="flex gap-[clamp(1.5rem,3vw,4.5rem)] pr-[1vw]">
                <NavLinks links={rightLinks} activeId={activeId} />
              </ul>
            </nav>

            <a
              href={restaurant.directionsUrl}
              className="inline-flex size-11 items-center justify-center rounded-md text-forest hover:bg-forest/10 lg:hidden"
            >
              <PinIcon className="size-7" />
              <span className="sr-only">Directions</span>
            </a>
          </div>
          {/* Double red rule: thick over thin. */}
          <div aria-hidden="true" className="h-[var(--rule-h)] border-t-[3px] border-b-2 border-accent" />
        </div>

        <a
          href="#top"
          aria-label={`${restaurant.name}, back to top`}
          className="site-header__logo absolute left-1/2 z-10 block min-h-11 rounded-md"
        >
          <Wordmark />
        </a>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} activeId={activeId} />
    </div>
  )
}
