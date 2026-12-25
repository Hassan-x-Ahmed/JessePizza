import { useEffect, useState } from 'react'

// Returns the id of the section crossing the middle of the viewport, or null.
// Pass an array defined outside the component so it does not change.
export function useActiveSection(ids, page) {
  const [active, setActive] = useState(null)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return

    const visible = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        setActive(ids.slice().reverse().find((id) => visible.has(id)) ?? null)
      },
      { rootMargin: '-90px 0px 0px 0px' },
    )

    for (const id of ids) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [ids, page])

  return active
}
