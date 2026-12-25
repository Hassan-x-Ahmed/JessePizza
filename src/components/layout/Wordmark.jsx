import { assets } from '../../assets/index.js'
import { restaurant } from '../../config/restaurant.js'

// The supplied logo file when there is one; until then a script lettering
// treatment with a brush underline. Decorative only: the parent link names it.
export default function Wordmark() {
  if (assets.logo) {
    return <img src={assets.logo} alt="" className="block h-[calc(var(--logo-size)*1.45)] w-auto" />
  }

  return (
    <span className="block" aria-hidden="true">
      <span className="wordmark block whitespace-nowrap px-1">
        {/* Lobster spaces the curly apostrophe widely; pull it in. */}
        {restaurant.name.split('’').map((part, index) => (
          <span key={part}>
            {index > 0 && <span className="-mx-[0.06em]">’</span>}
            {part}
          </span>
        ))}
      </span>
      <svg viewBox="0 0 300 30" className="mx-auto -mt-[0.16em] block h-[0.36em] w-[92%] text-accent" style={{ fontSize: 'var(--logo-size)' }}>
        <path
          d="M5 25C69 -4 162 1 228 10C261 14 279 13 295 6C284 24 255 25 212 20C140 11 68 11 5 29Z"
          fill="currentColor"
          stroke="var(--color-paper)"
          strokeWidth="3"
          paintOrder="stroke"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
