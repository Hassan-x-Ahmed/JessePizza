import { formatPrice } from '../../utils/money.js'
import ArtImage from '../common/ArtImage.jsx'

// One dish. Phones: compact row with a thumbnail. Wider screens: photo card.
// The pill button opens the product customization dialog.
function actionLabel(dish) {
  if (dish.variants.length > 1) return 'Choose size'
  if (dish.optionGroups.length > 0) return 'Customize'
  return 'Details'
}

function displayPrice(dish) {
  const prices = dish.variants.filter((v) => v.available).map((v) => v.priceMinor)
  if (prices.length > 1) return `From ${formatPrice(Math.min(...prices), dish.currency)}`
  return formatPrice(prices[0] ?? dish.priceMinor, dish.currency)
}

export default function DishCard({ dish, index = 0, onChoose, inOrder = false }) {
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
          <h4 className={`font-display-tight text-xl font-extrabold sm:text-3xl ${soldOut ? 'text-ink/60' : 'text-ink'}`}>
            {dish.name}
          </h4>
          <p className={`font-display text-lg font-bold tabular-nums sm:text-xl ${soldOut ? 'text-ink/70 line-through' : 'text-accent'}`}>
            {displayPrice(dish)}
          </p>
        </div>
        {dish.description && (
          <p className="mt-1 line-clamp-2 font-display text-ink/80 italic sm:text-lg">{dish.description}</p>
        )}
        {soldOut && <p className="mt-1 text-sm font-semibold text-ink/70 sm:sr-only">Currently sold out</p>}
        {onChoose && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="button"
              disabled={soldOut}
              aria-label={soldOut ? `${dish.name} is sold out` : `${actionLabel(dish)}: ${dish.name}`}
              onClick={() => onChoose(dish)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-accent px-4 font-display font-semibold text-accent transition-colors hover:bg-accent hover:text-paper disabled:cursor-not-allowed disabled:border-rule disabled:text-ink/50 disabled:hover:bg-transparent"
            >
              {soldOut ? 'Sold out' : actionLabel(dish)}
              {!soldOut && <span aria-hidden="true">+</span>}
            </button>
            {inOrder && <span className="text-sm font-semibold text-basil">✓ In your order</span>}
          </div>
        )}
      </div>
    </article>
  )
}
