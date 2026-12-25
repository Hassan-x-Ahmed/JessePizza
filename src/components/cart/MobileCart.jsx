import { useRef, useState } from 'react'
import { useCart } from '../../hooks/useCart.js'
import { useModalDialog } from '../../hooks/useModalDialog.js'
import { formatPrice } from '../../utils/money.js'
import { CloseIcon } from '../common/icons.jsx'
import CartContents from './CartContents.jsx'

// Phones and tablets: a floating bar with the count and total that opens a
// slide-up order drawer. Hidden from 1024px, where the receipt panel shows.
export default function MobileCart({ onEdit, onCheckout }) {
  const cart = useCart()
  const [open, setOpen] = useState(false)
  if (cart.lines.length === 0) return null

  return (
    <div className="lg:hidden">
      <div data-cart-bar className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
          className="mx-auto flex min-h-14 w-full max-w-xl items-center justify-between gap-3 rounded-xl bg-accent px-5 font-display text-paper shadow-lg shadow-ink/25 transition-colors hover:bg-tomato"
        >
          <span className="text-lg font-semibold">
            View order{' '}
            <span className="ml-2 rounded-full bg-paper px-2 py-0.5 text-base font-bold text-accent tabular-nums">
              {cart.count}
              <span className="sr-only"> {cart.count === 1 ? 'item' : 'items'}</span>
            </span>
          </span>
          <span className="text-lg font-bold tabular-nums">
            {cart.count > 0 ? formatPrice(cart.subtotalMinor, cart.currency) : ''}
          </span>
        </button>
      </div>
      {open && (
        <CartDrawer
          onClose={() => setOpen(false)}
          onEdit={(line) => {
            setOpen(false)
            onEdit(line)
          }}
          onCheckout={() => {
            setOpen(false)
            onCheckout()
          }}
        />
      )}
    </div>
  )
}

function CartDrawer({ onClose, onEdit, onCheckout }) {
  const panelRef = useRef(null)
  useModalDialog(true, onClose, panelRef)

  return (
    <div className="fixed inset-0 z-[60] flex items-end">
      <div aria-hidden="true" onClick={onClose} className="product-backdrop absolute inset-0 bg-ink/60" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-order-heading"
        className="cart-sheet relative flex max-h-[88dvh] w-full flex-col rounded-t-2xl bg-paper-light shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-rule px-5 py-3">
          <h2 id="drawer-order-heading" className="font-display-tight text-3xl font-black text-forest italic">
            My order
          </h2>
          <button
            type="button"
            onClick={onClose}
            data-autofocus
            className="inline-flex size-11 items-center justify-center rounded-full text-forest hover:bg-forest/10"
          >
            <CloseIcon />
            <span className="sr-only">Close order</span>
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <CartContents onEdit={onEdit} onCheckout={onCheckout} idPrefix="drawer" />
        </div>
      </div>
    </div>
  )
}
