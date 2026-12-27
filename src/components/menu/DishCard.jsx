import { formatPrice } from '../../utils/money.js'
import ArtImage from '../common/ArtImage.jsx'
import { useCart } from '../../hooks/useCart.js'
import { buildSelectedItem, initialSelection, isCustomizable } from '../../utils/customize.js'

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
  const cart = useCart()
  const soldOut = !dish.available
  const quickAdd = !soldOut && !isCustomizable(dish)

  return (
    <article
      aria-label={dish.name}
      className="menu-card group relative grid h-full grid-cols-[32%_minmax(0,1fr)] gap-3 rounded-2xl border border-rule bg-paper-light p-2 sm:flex sm:flex-col sm:gap-0 sm:p-0"
      style={{ '--delay': `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-rule sm:aspect-[16/9] sm:rounded-b-none sm:rounded-t-2xl">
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

      <div className="flex min-w-0 flex-1 flex-col pr-1 sm:p-5">
        <h4 className="font-display-tight text-lg leading-tight font-extrabold text-ink sm:text-2xl">
          {dish.name}
        </h4>
        {dish.description && <p className="mt-1 line-clamp-2 text-sm leading-snug text-ink/75 sm:mt-2 sm:text-base">{dish.description}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-2 sm:pt-4">
          <p className="font-display text-base font-bold text-forest tabular-nums sm:text-xl">{displayPrice(dish)}</p>
          {onChoose && (
            <button
              type="button"
              disabled={soldOut}
              aria-label={soldOut ? dish.name + ' is sold out' : actionLabel(dish) + ': ' + dish.name}
              onClick={() => onChoose(dish)}
              className="dish-action inline-flex min-h-11 items-center font-bold text-forest underline underline-offset-4 after:absolute after:inset-0 after:rounded-2xl hover:text-tomato disabled:text-ink/70 disabled:no-underline"
            >
              <span className="text-sm">{soldOut ? 'Sold out' : actionLabel(dish)}</span>
            </button>
          )}
        </div>
        {quickAdd && (
          <button
            type="button"
            disabled={inOrder}
            aria-label={(inOrder ? 'Added: ' : 'Add to order: ') + dish.name}
            onClick={() => cart.add(dish, buildSelectedItem(dish, initialSelection(dish)))}
            className="relative mt-2 min-h-11 rounded-full bg-accent px-3 text-sm font-bold text-white hover:bg-tomato disabled:cursor-default disabled:bg-forest/10 disabled:text-forest"
          >
            {inOrder ? '✓ In your order' : '+ Add to order'}
          </button>
        )}
      </div>
    </article>
  )
}
