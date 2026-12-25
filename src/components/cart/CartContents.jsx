import pizzaDoodle from '../../assets/illustrations/pizza-doodle.svg'
import { useRef } from 'react'
import { restaurant } from '../../config/restaurant.js'
import { useCart } from '../../hooks/useCart.js'
import { formatPrice } from '../../utils/money.js'
import { ArrowIcon } from '../common/icons.jsx'
import CartLine from './CartLine.jsx'

// Receipt body shared by the desktop panel and the phone drawer.
export default function CartContents({ onEdit, onCheckout, idPrefix }) {
  const cart = useCart()
  const summaryRef = useRef(null)
  const noteId = `${idPrefix}-checkout-note`
  const itemsLabel = `${cart.count} ${cart.count === 1 ? 'item' : 'items'}`

  function remove(lineId) {
    cart.remove(lineId)
    // The removed button disappears; move focus to the running total.
    summaryRef.current?.focus()
  }

  return (
    <>
      {cart.lines.length === 0 ? (
        <div className="mt-6 text-center">
          <img src={pizzaDoodle} alt="" width="80" height="68" className="mx-auto mb-3" />
          <p className="font-display text-xl font-bold">Your order is empty.</p>
          <p className="mt-2 text-ink/80">Choose a dish from the menu to start.</p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-rule">
          {cart.lines.map((line) => (
            <CartLine key={line.id} line={line} onQuantity={cart.setQuantity} onRemove={remove} onEdit={onEdit} />
          ))}
        </ul>
      )}

      <div
        ref={summaryRef}
        tabIndex={-1}
        className="mt-5 flex items-baseline justify-between border-t-2 border-dashed border-forest/40 pt-4 font-display focus:outline-none"
      >
        <span className="text-2xl font-bold">{itemsLabel}</span>
        {cart.count > 0 && (
          <span className="text-right">
            <span className="block text-sm font-semibold tracking-widest text-basil uppercase">Subtotal</span>
            <span className="text-2xl font-bold text-accent tabular-nums">
              {formatPrice(cart.subtotalMinor, cart.currency)}
            </span>
          </span>
        )}
      </div>

      {cart.lines.length > 0 && (
        <>
          <button
            type="button"
            onClick={onCheckout}
            disabled={!onCheckout || cart.count === 0 || cart.hasUnavailable}
            aria-describedby={noteId}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-accent px-5 font-display text-xl font-semibold text-paper transition-colors hover:bg-tomato disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-accent"
          >
            Review order
            <ArrowIcon className="size-5" />
          </button>
          <p id={noteId} className="mt-3 text-sm text-ink/80">
            {cart.hasUnavailable
              ? 'Remove unavailable items to continue. '
              : ''}
            Prefer to order by phone? Call{' '}
            <a href={restaurant.phone.href} className="font-semibold whitespace-nowrap text-accent underline underline-offset-2">
              {restaurant.phone.label}
            </a>
            .
          </p>
        </>
      )}
      {cart.lines.length === 0 && (
        <p className="mt-4 text-sm text-ink/80">
          Prefer to order by phone? Call{' '}
          <a href={restaurant.phone.href} className="font-semibold whitespace-nowrap text-accent underline underline-offset-2">
            {restaurant.phone.label}
          </a>
          .
        </p>
      )}
    </>
  )
}
