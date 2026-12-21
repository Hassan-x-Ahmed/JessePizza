import { useEffect, useState } from 'react'

// True once the page has scrolled past `enterAt`; false again only above
// `exitAt`. The gap between the two stops flicker around a single threshold.
export function useScrollCompact(enterAt = 120, exitAt = 40) {
  const [compact, setCompact] = useState(() => window.scrollY > enterAt)

  useEffect(() => {
    let frame = 0

    function update() {
      frame = 0
      const y = window.scrollY
      setCompact((wasCompact) => (wasCompact ? y > exitAt : y > enterAt))
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [enterAt, exitAt])

  return compact
}
