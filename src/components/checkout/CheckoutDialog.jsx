import { useRef, useState } from 'react'
import { validateCustomerName } from '../../api/orders.js'
import { CUSTOMER_NAME_MAX_LENGTH, demo } from '../../config/ordering.js'
import { useCart } from '../../hooks/useCart.js'
import { useCheckout } from '../../hooks/useCheckout.js'
import { useModalDialog } from '../../hooks/useModalDialog.js'
import { formatPrice } from '../../utils/money.js'
import CartLine from '../cart/CartLine.jsx'
import { CloseIcon } from '../common/icons.jsx'
import OrderConfirmation from './OrderConfirmation.jsx'
import UncertainOutcome from './UncertainOutcome.jsx'

const problemText = {
  offline: 'We couldn’t reach the order system, so nothing was sent. Check your connection and try again.',
  changed: 'Your order was updated to match the latest menu. Check the items and prices below, then place your order again.',
  unavailable: 'Some items are no longer available. Remove them to continue.',
}

const busyText = { checking: 'Checking the menu…', submitting: 'Placing your order…' }

// Review, name, place order, then confirmation. Desktop: centred modal.
// Phones: full-screen sheet with the total and button fixed at the bottom.
export default function CheckoutDialog({ onClose, onBackToMenu, onMenu }) {
  const cart = useCart()
  const checkout = useCheckout({ onMenu })
  const panelRef = useRef(null)
  const nameRef = useRef(null)
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState(null)

  // Closing is blocked while the order is being sent.
  const close = () => {
    if (checkout.busy) return
    if (checkout.phase === 'placed') onBackToMenu()
    else onClose()
  }
  useModalDialog(true, close, panelRef)

  function submit(event) {
    event.preventDefault()
    const error = validateCustomerName(name)
    setNameError(error)
    if (error) {
      nameRef.current.focus()
      return
    }
    checkout.placeOrder(name)
  }

  const empty = cart.lines.length === 0
  const canPlace = !empty && !cart.hasUnavailable && !checkout.busy
  const title = { placed: demo ? 'Demo complete' : 'Order placed', uncertain: 'Order not confirmed' }[checkout.phase] ?? 'Review your order'
  const nameLength = Array.from(name.trim()).length

  return (
    <div className="fixed inset-0 z-[60] flex items-stretch justify-center md:items-center md:p-6">
      <div aria-hidden="true" onClick={close} className="product-backdrop absolute inset-0 bg-ink/60" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        aria-busy={checkout.busy}
        className="product-sheet relative flex h-full w-full flex-col overflow-hidden bg-paper md:h-auto md:max-h-[92vh] md:max-w-2xl md:rounded-2xl md:shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3 sm:px-8">
          <h2 id="checkout-title" className="font-display-tight text-3xl font-black text-forest italic">
            {title}
          </h2>
          <button
            type="button"
            onClick={close}
            disabled={checkout.busy}
            data-autofocus
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-forest hover:bg-forest/10 disabled:opacity-40"
          >
            <CloseIcon />
            <span className="sr-only">Close checkout</span>
          </button>
        </div>

        {checkout.phase === 'placed' ? (
          <OrderConfirmation receipt={checkout.receipt} onBackToMenu={onBackToMenu} />
        ) : checkout.phase === 'uncertain' ? (
          <UncertainOutcome onBack={checkout.backToReview} onRetry={() => checkout.placeOrder(name)} />
        ) : (
          <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <fieldset disabled={checkout.busy} className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8">
              <legend className="sr-only">Your order</legend>

              {checkout.problem && (
                <div role="alert" className="mb-5 rounded-lg border-2 border-accent/40 bg-accent/5 px-4 py-3">
                  {checkout.problem.type === 'rejected' ? (
                    <>
                      <p className="font-display text-lg font-bold text-accent">Your order was not placed.</p>
                      {checkout.problem.message && <p className="mt-1">{checkout.problem.message}</p>}
                      <p className="mt-1 text-sm">Your items are still here. Check them before trying again.</p>
                    </>
                  ) : (
                    <p className="font-semibold text-accent">{problemText[checkout.problem.type]}</p>
                  )}
                </div>
              )}

              {empty ? (
                <div>
                  <p className="font-display text-xl font-bold">Your order is empty.</p>
                  <button
                    type="button"
                    onClick={onBackToMenu}
                    className="mt-3 inline-flex min-h-11 items-center font-display font-semibold text-accent underline underline-offset-4"
                  >
                    Back to the menu
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-rule">
                  {cart.lines.map((line) => (
                    <CartLine key={line.id} line={line} onQuantity={cart.setQuantity} onRemove={cart.remove} />
                  ))}
                </ul>
              )}

              <div className="mt-3 border-t-2 border-dashed border-forest/40 pt-5">
                <label htmlFor="checkout-name" className="font-display-tight text-2xl font-extrabold">
                  Your name
                </label>
                <p id="checkout-name-hint" className="text-sm text-ink/70">
                  Use up to {CUSTOMER_NAME_MAX_LENGTH} characters.
                </p>
                <input
                  ref={nameRef}
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    if (nameError) setNameError(validateCustomerName(event.target.value))
                  }}
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={`checkout-name-hint${nameError ? ' checkout-name-error' : ''}`}
                  aria-required="true"
                  className={`mt-2 min-h-12 w-full rounded-xl border-2 bg-paper-light px-4 text-lg focus:outline-none ${
                    nameError ? 'border-accent' : 'border-rule focus:border-forest'
                  }`}
                />
                <div className="mt-1 flex justify-between gap-3 text-sm">
                  <p id="checkout-name-error" className="font-semibold text-accent">
                    {nameError}
                  </p>
                  <p className={`tabular-nums ${nameLength > CUSTOMER_NAME_MAX_LENGTH ? 'text-accent' : 'text-ink/70'}`}>
                    {nameLength}/{CUSTOMER_NAME_MAX_LENGTH}
                  </p>
                </div>
              </div>

              <p className="mt-3 rounded-xl border-l-4 border-forest bg-forest/5 px-4 py-3 text-sm text-ink/80">
                {demo ? (
                  <><strong>Demo checkout.</strong> Use a sample name. Only the local admin preview will see this order.</>
                ) : (
                  <><strong>Concept preview.</strong> Test orders are not sent to the restaurant.</>
                )}
              </p>
            </fieldset>

            <div className="border-t border-rule bg-paper px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
              <dl className="mb-3 flex items-baseline justify-between">
                <dt className="font-display text-lg font-bold">
                  Total <span className="text-sm font-normal text-ink/70">· {cart.count} {cart.count === 1 ? 'item' : 'items'}</span>
                </dt>
                <dd className="font-display text-2xl font-bold text-accent tabular-nums">
                  {cart.count > 0 ? formatPrice(cart.subtotalMinor, cart.currency) : '—'}
                </dd>
              </dl>
              <button
                type="submit"
                disabled={!canPlace}
                className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-accent px-5 font-display text-xl font-semibold text-paper transition-[background-color,transform] duration-200 hover:bg-tomato active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
              >
                {checkout.busy && <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-paper border-t-transparent" />}
                {checkout.busy ? busyText[checkout.phase] : demo ? 'Place demo order' : 'Place order'}
              </button>
              <p role="status" className="sr-only">
                {checkout.busy ? busyText[checkout.phase] : ''}
              </p>
              <p className="mt-2 text-center text-xs text-ink/70">
                {demo ? 'Sample prices in Pakistani rupees' : 'The order system confirms the final total when the order is placed.'}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
