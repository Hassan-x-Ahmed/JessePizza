import { formatPrice } from '../../utils/money.js'
import ArtImage from '../common/ArtImage.jsx'

// One dish. Phones: compact row with a thumbnail. Wider screens: photo card.
// Add controls arrive with the cart (ticket 03).
export default function DishCard({ dish, index = 0 }) {
  const soldOut = !dish.available

  return (
    <article
      aria-label={dish.name}
      className="menu-card group grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-1 sm:gap-0"
      style={{ '--delay': `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-rule sm:aspect-[16/10] sm:rounded-xl">
        <ArtImage
          src={dish.imageUrl}
          width="800"
          height="500"
          className={`transition-transform duration-500 ease-out-soft ${soldOut ? 'opacity-60 grayscale' : 'group-hover:scale-[1.04]'}`}
        />
        {soldOut && (
          <span className="absolute top-2 left-2 rounded bg-ink px-2 py-0.5 text-xs font-bold tracking-wide text-paper uppercase sm:top-3 sm:left-3 sm:text-sm">
            Sold out
          </span>
        )}
      </div>

      <div className="min-w-0 sm:px-1 sm:pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className={`font-display-tight text-xl font-extrabold sm:text-3xl ${soldOut ? 'text-ink/60' : 'text-ink'}`}>
            {dish.name}
          </h3>
          <p className={`font-display text-lg font-bold tabular-nums sm:text-xl ${soldOut ? 'text-ink/50 line-through' : 'text-accent'}`}>
            {formatPrice(dish.priceMinor, dish.currency)}
          </p>
        </div>
        {dish.description && (
          <p className="mt-1 line-clamp-2 font-display text-ink/80 italic sm:text-lg">{dish.description}</p>
        )}
        {soldOut && <p className="mt-1 text-sm font-semibold text-ink/70 sm:sr-only">Currently sold out</p>}
      </div>
    </article>
  )
}
