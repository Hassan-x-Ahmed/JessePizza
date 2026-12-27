import { useCallback, useRef, useState } from 'react'
import { navLinks, restaurant } from '../../config/restaurant.js'
import { useLocalHours } from '../../hooks/useLocalHours.js'
import { useActiveSection } from '../../hooks/useActiveSection.js'
import { useScrollCompact } from '../../hooks/useScrollCompact.js'
import { MenuIcon, PhoneIcon, PinIcon } from '../common/icons.jsx'
import MobileMenu from './MobileMenu.jsx'
import Wordmark from './Wordmark.jsx'
import { useCart } from '../../hooks/useCart.js'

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

export default function Navbar({ page, onAdmin }) {
  const { count } = useCart()
  const today = useLocalHours()
  const compact = useScrollCompact()
  const section = useActiveSection(sectionIds, page)
  const activeId = section || page
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <div className="site-header" data-compact={compact} data-admin={Boolean(onAdmin)}>
      {/* Keeps the page below the fixed header from moving when it compacts. */}
      <div className="site-header-spacer" />

      <header
        className={`site-header__panel fixed inset-x-0 top-0 z-40 bg-paper ${compact ? 'shadow-md shadow-ink/10' : ''}`}
      >
        <div className="site-header__strip bg-forest text-paper">
          <div className="mx-auto flex h-[var(--strip-full)] max-w-[96rem] items-center justify-between px-4 font-sans text-xs font-bold tracking-wider uppercase sm:px-6 sm:text-sm lg:px-12">
            <div className="flex items-center gap-4">
              {onAdmin && (
                <button onClick={onAdmin} className="flex min-h-11 items-center gap-1.5 font-bold hover:underline focus-visible:outline-paper">
                  Admin <span aria-hidden="true">↗</span>
                </button>
              )}
              <a href="#visit" className="flex items-center gap-1.5 hover:underline max-[370px]:hidden">
                <PinIcon className="size-4" />
                {restaurant.location}
                <span className="hidden border-l border-paper/40 pl-4 ml-2 tracking-normal normal-case 2xl:inline">
                  Regular hours today {today.time}
                </span>
              </a>
            </div>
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
              <ul className="flex gap-[clamp(1rem,2vw,3rem)]">
                <NavLinks links={rightLinks} activeId={activeId} />
              </ul>
            </nav>

            <a
              href="#menu"
              aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}. Go to menu`}
              className="relative ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-forest hover:bg-forest/10 lg:ml-5"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 7h14l2 14H3L5 7Zm4 2V5a3 3 0 0 1 6 0v4" />
              </svg>
              <span className="absolute top-0 right-0 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-bold text-white">{count}</span>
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
