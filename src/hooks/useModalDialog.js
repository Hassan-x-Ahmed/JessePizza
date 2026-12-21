import { useEffect, useRef } from 'react'

const focusable = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])'

// Shared modal behaviour: focuses the panel's [data-autofocus] element (or its
// first control), traps Tab, closes on Escape, locks page scrolling and
// returns focus to where it was when the dialog closes.
export function useModalDialog(open, onClose, panelRef) {
  // Latest onClose without re-running the effect (which would move focus).
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!open) return undefined

    const panel = panelRef.current
    const previousFocus = document.activeElement
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    ;(panel.querySelector('[data-autofocus]') ?? panel.querySelector(focusable))?.focus()

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const items = [...panel.querySelectorAll(focusable)]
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
  }, [open, panelRef])
}
