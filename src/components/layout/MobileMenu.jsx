import { useEffect, useRef } from 'react'
import { navLinks, restaurant } from '../../config/restaurant.js'
import { CloseIcon, PhoneIcon, PinIcon } from '../common/icons.jsx'

const focusable = 'a[href], button:not([disabled])'

// Slide-in navigation for small screens. While open it traps focus, closes on
// Escape or backdrop click, locks page scrolling and returns focus on close.
export default function MobileMenu({ open, onClose, activeId }) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const panel = panelRef.current
    const previousFocus = document.activeElement
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    panel.querySelector(focusable)?.focus()

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const items = panel.querySelectorAll(focusable)
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      root.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [open, onClose])

  return (
    <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-ink/55 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
        inert={!open}
        className={`absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col overflow-y-auto bg-paper shadow-2xl transition-transform duration-300 ease-out-soft ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b-4 border-double border-accent px-4 py-2">
          <span className="font-script text-3xl text-accent">{restaurant.name}</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-md text-forest hover:bg-forest/10"
          >
            <CloseIcon />
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        <nav aria-label="Mobile" className="px-4 py-4">
          <ul>
            {navLinks.map((link) => (
              <li key={link.label} className="border-b border-rule">
                <a
                  href={link.href}
                  onClick={onClose}
                  aria-current={link.href === `#${activeId}` ? 'location' : undefined}
                  className="flex min-h-14 items-center font-display text-2xl font-bold text-forest transition-colors hover:text-accent aria-[current]:text-accent"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto grid gap-3 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <a
            href={restaurant.phone.href}
            onClick={onClose}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-accent px-4 font-display text-lg font-semibold text-paper transition-colors hover:bg-tomato"
          >
            <PhoneIcon className="size-5" />
            Call restaurant
          </a>
          <a
            href={restaurant.directionsUrl}
            onClick={onClose}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border-2 border-forest px-4 font-display text-lg font-semibold text-forest transition-colors hover:bg-forest hover:text-paper"
          >
            <PinIcon className="size-5" />
            Get directions
          </a>
        </div>
      </div>
    </div>
  )
}
