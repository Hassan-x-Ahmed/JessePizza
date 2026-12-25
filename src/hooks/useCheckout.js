import { useRef, useState } from 'react'
import { fetchMenu } from '../api/menu.js'
import { buildOrderPayload, submitOrder } from '../api/orders.js'
import { cartSubtotalMinor, checkLines, orderableLines } from '../utils/cart.js'
import { useCart } from './useCart.js'

// Checkout flow (ticket 04).
// phase: 'review' | 'checking' | 'submitting' | 'uncertain' | 'placed'
// problem (shown in review): { type: 'offline' | 'changed' | 'rejected' | 'unavailable', message? }
//
// 1. Re-read the menu. If prices or availability changed, update the cart and
//    stop so the customer sees the change before anything is sent.
// 2. Send POST /api/orders once. Only a valid 201 with an order id clears the cart.
// 3. If the answer is unclear, say so and leave any retry to the customer.
export function useCheckout({ onMenu } = {}) {
  const cart = useCart()
  const [phase, setPhase] = useState('review')
  const [problem, setProblem] = useState(null)
  const [receipt, setReceipt] = useState(null)
  // Blocks a second submission even before React re-renders (double taps).
  const inFlight = useRef(false)

  async function placeOrder(customerName) {
    if (inFlight.current) return
    inFlight.current = true
    setProblem(null)
    try {
      setPhase('checking')
      let dishes
      try {
        const menu = await fetchMenu()
        dishes = menu.dishes
        onMenu?.(menu)
      } catch {
        setProblem({ type: 'offline' })
        setPhase('review')
        return
      }

      const { lines, changed } = checkLines(cart.lines, dishes, cart.capabilities)
      if (changed) {
        cart.sync(dishes)
        setProblem({ type: 'changed' })
        setPhase('review')
        return
      }
      const orderable = orderableLines(lines)
      if (orderable.length === 0 || orderable.length !== lines.length) {
        setProblem({ type: 'unavailable' })
        setPhase('review')
        return
      }

      const estimateMinor = cartSubtotalMinor(orderable)
      setPhase('submitting')
      const result = await submitOrder(buildOrderPayload(customerName, orderable, estimateMinor))

      if (result.outcome === 'placed') {
        setReceipt({
          orderId: result.orderId,
          customerName: customerName.trim(),
          lines: orderable,
          currency: orderable[0].currency,
          estimateMinor,
          // The server's total is authoritative; fall back to the estimate only if it is unreadable.
          totalMinor: result.totalMinor ?? null,
        })
        cart.clear()
        setPhase('placed')
        return
      }
      if (result.outcome === 'uncertain') {
        setPhase('uncertain')
        return
      }

      // Rejected: nothing was saved. Re-read the menu so sold-out items show.
      const unavailable = result.status === 403 || result.status >= 500
      setProblem({
        type: 'rejected',
        message: unavailable
          ? 'Online ordering is unavailable right now.'
          : result.message?.startsWith('Request failed with status') ? null : result.message,
      })
      setPhase('review')
      try {
        const menu = await fetchMenu()
        onMenu?.(menu)
        cart.sync(menu.dishes)
      } catch {
        // The error message above is enough; the cart is unchanged.
      }
    } finally {
      inFlight.current = false
    }
  }

  return {
    phase,
    problem,
    receipt,
    busy: phase === 'checking' || phase === 'submitting',
    placeOrder,
    backToReview: () => setPhase('review'),
  }
}
