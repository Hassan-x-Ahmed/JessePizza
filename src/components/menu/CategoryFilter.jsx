import { useEffect, useRef } from 'react'

export default function CategoryFilter({ categories, active, onSelect }) {
  const strip = useRef(null)
  useEffect(() => {
    const row = strip.current
    const button = row.querySelector('[aria-current="location"]')
    if (button && row.scrollWidth > row.clientWidth) {
      row.scrollLeft = button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2
    }
  }, [active, categories.length])
  return (
    <div ref={strip} role="group" aria-label="Jump to category" className="relative overflow-x-auto py-2">
      <ul className="flex w-max gap-2 px-1">
        {[null, ...categories].map((name) => (
          <li key={name === null ? 'menu-top' : 'section-' + name}>
            <button
              type="button"
              aria-current={active === name ? 'location' : undefined}
              onClick={() => onSelect(name)}
              className="min-h-11 whitespace-nowrap rounded-full border border-rule bg-paper-light px-4 font-sans text-sm font-bold sm:text-base text-forest transition-colors hover:bg-forest hover:text-paper aria-[current=location]:border-accent aria-[current=location]:bg-accent aria-[current=location]:text-paper"
            >
              {name ?? 'All'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
