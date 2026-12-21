import { useEffect, useRef } from 'react'

// The request was sent but no clear answer came back (connection lost,
// timeout, unreadable success). The order may exist, so nothing is retried
// automatically and the cart is kept.
export default function UncertainOutcome({ onBack, onRetry }) {
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
      <h3 ref={headingRef} tabIndex={-1} className="font-display-tight text-3xl font-black text-accent focus:outline-none">
        We couldn’t confirm your order
      </h3>
      <p className="mt-3 text-lg">
        Your order was sent, but no clear answer came back. It may or may not have been recorded.
      </p>
      <p className="mt-2 text-ink/80">
        Your items are still in your order. Trying again could record the same order twice.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-md border-2 border-forest px-5 font-display text-lg font-semibold text-forest hover:bg-forest hover:text-paper"
        >
          Back to my order
        </button>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-md bg-accent px-5 font-display text-lg font-semibold text-paper hover:bg-tomato"
        >
          Try again anyway
        </button>
      </div>
    </div>
  )
}
