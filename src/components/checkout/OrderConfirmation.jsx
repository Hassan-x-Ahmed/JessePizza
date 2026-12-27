import { demo } from '../../config/ordering.js'
import { useEffect, useRef } from 'react'
import { lineDetails } from '../../utils/cart.js'
import { formatPrice } from '../../utils/money.js'
import { ScribbleUnderline } from '../common/icons.jsx'

// The demo server returns a temporary receipt number. Only the real API persists orders.
export default function OrderConfirmation({ receipt, onBackToMenu }) {
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus(), [])

  const { currency } = receipt
  const total = receipt.totalMinor ?? receipt.estimateMinor
  const differs = receipt.totalMinor != null && receipt.totalMinor !== receipt.estimateMinor

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-t-xl border-x border-t border-rule bg-paper-light px-6 pt-6 pb-5 shadow-sm">
          <p className="font-script text-3xl text-accent">Thank you!</p>
          <h3 ref={headingRef} tabIndex={-1} className="mt-1 font-display-tight text-5xl font-black text-ink focus:outline-none">
            {demo ? `Demo #${receipt.orderId}` : `Order #${receipt.orderId} placed!`}
          </h3>
          <ScribbleUnderline className="mt-1 h-3 w-44 text-forest" />
          <p className="mt-3 text-ink/80 [overflow-wrap:anywhere]">
            {receipt.customerName}, {demo ? 'your checkout test is complete.' : 'your order has been recorded. Keep this number for reference.'}
          </p>

          <ul className="mt-5 divide-y divide-rule border-t-2 border-dashed border-forest/40">
            {receipt.lines.map((line) => (
              <li key={line.id} className="flex items-baseline justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="font-display text-lg font-bold">
                    {line.quantity > 1 && `${line.quantity} × `}
                    {line.name}
                  </span>
                  {lineDetails(line) && <span className="block font-display text-ink/70 italic">{lineDetails(line)}</span>}
                </span>
                <span className="shrink-0 font-display font-bold whitespace-nowrap tabular-nums">
                  {formatPrice(line.unitPriceMinor * line.quantity, currency)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-baseline justify-between border-t-2 border-dashed border-forest/40 pt-4 font-display">
            <span className="text-2xl font-bold">Total</span>
            <span className="text-2xl font-bold text-accent tabular-nums">{formatPrice(total, currency)}</span>
          </div>
          {differs && (
            <p className="mt-2 text-sm text-ink/80">
              This is the total calculated by the order system. It differs from the {formatPrice(receipt.estimateMinor, currency)}{' '}
              shown before you ordered.
            </p>
          )}
          {receipt.totalMinor == null && (
            <p className="mt-2 text-sm text-ink/80">The order system did not return a readable total; this is the estimate.</p>
          )}
        </div>
        <div className="receipt-edge" aria-hidden="true" />

        <p className="mt-5 text-sm text-ink/70">
          {demo ? 'See this order in Admin → Orders until the preview restarts.' : 'This is a test order. It was not sent to the restaurant.'}
        </p>
        <button
          type="button"
          onClick={onBackToMenu}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-accent px-5 font-display text-xl font-semibold text-paper transition-colors hover:bg-tomato"
        >
          Back to the menu
        </button>
      </div>
    </div>
  )
}
