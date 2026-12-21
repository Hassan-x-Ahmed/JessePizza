import { useMemo, useReducer } from 'react'
import { orderCapabilities } from '../config/ordering.js'
import { cartCount, cartReducer, cartSubtotalMinor, createCart } from '../utils/cart.js'
import { CartContext } from './cartContext.js'

// Holds the cart in memory for this visit only: nothing is saved to the
// browser, and a page reload starts a new order.
export default function CartProvider({ children, capabilities = orderCapabilities }) {
  const [state, dispatch] = useReducer(cartReducer, capabilities, createCart)

  // Actions never change identity, so effects may depend on them safely.
  const actions = useMemo(
    () => ({
      add: (dish, item) => dispatch({ type: 'add', dish, item }),
      replace: (lineId, dish, item) => dispatch({ type: 'replace', lineId, dish, item }),
      setQuantity: (lineId, quantity) => dispatch({ type: 'quantity', lineId, quantity }),
      remove: (lineId) => dispatch({ type: 'remove', lineId }),
      sync: (dishes) => dispatch({ type: 'sync', dishes }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [],
  )

  const value = useMemo(() => {
    const { lines } = state
    return {
      ...actions,
      lines,
      capabilities: state.capabilities,
      count: cartCount(lines),
      subtotalMinor: cartSubtotalMinor(lines),
      currency: lines[0]?.currency ?? null,
      hasUnavailable: lines.some((line) => line.status !== 'ok'),
      hasKey: (key) => lines.some((line) => line.key === key && line.status === 'ok'),
    }
  }, [state, actions])

  return (
    <CartContext value={value}>
      {children}
      {/* One polite announcement region for every cart change. */}
      <p className="sr-only" aria-live="polite">
        {state.notice}
      </p>
    </CartContext>
  )
}
