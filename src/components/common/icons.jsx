// Small inline icons. They are decorative: the link or button text names the action.
const base = {
  'aria-hidden': true,
  focusable: false,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function ArrowIcon({ className = 'size-6', strokeWidth = 2.5 }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={strokeWidth} className={className} {...base}>
      <path d="M3 12h17M14 5l7 7-7 7" />
    </svg>
  )
}

export function PhoneIcon({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} fill="currentColor" stroke="none">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
    </svg>
  )
}

export function PinIcon({ className = 'size-6' }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={2} className={className} {...base}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

export function MenuIcon({ className = 'size-7' }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={2.25} className={className} {...base}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function CloseIcon({ className = 'size-7' }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={2.25} className={className} {...base}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

// Hand-drawn green underline used under promotional headings.
export function ScribbleUnderline({ className = '' }) {
  return (
    <svg viewBox="0 0 160 12" className={className} {...base} stroke="currentColor" strokeWidth={3}>
      <path d="M3 8c30-5 70-7 108-5 16 1 30 2 46 5" />
    </svg>
  )
}

export function SearchIcon({ className = 'size-6' }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={2.25} className={className} {...base}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
    </svg>
  )
}
