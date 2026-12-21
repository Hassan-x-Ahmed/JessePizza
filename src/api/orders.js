import { CUSTOMER_NAME_MAX_LENGTH, ORDER_TIMEOUT_MS } from '../config/ordering.js'
import { toMinorUnits } from '../utils/money.js'
import { ApiError, postJson } from './http.js'

// POST /api/orders (backend d43b762). Request:
//   { customer_name, items: [{ dish_id, quantity }], total }
// The server ignores `total`, reads prices from MySQL and returns
//   201 { orderId, message, total_amount }
// Errors: 400 (name, empty or invalid items, sold out), 404 (missing dish), 500.

export function validateCustomerName(name) {
  const trimmed = name.trim()
  if (!trimmed) return 'Please enter your name.'
  // Count characters as MySQL does, not UTF-16 code units.
  if (Array.from(trimmed).length > CUSTOMER_NAME_MAX_LENGTH)
    return `Please keep your name to ${CUSTOMER_NAME_MAX_LENGTH} characters.`
  return null
}

// `total` is sent for the course specification only; the server's total wins.
export function buildOrderPayload(customerName, lines, subtotalMinor) {
  return {
    customer_name: customerName.trim(),
    items: lines.map((line) => ({ dish_id: line.dishId, quantity: line.quantity })),
    total: subtotalMinor / 100,
  }
}

// Sends the order once and describes what happened. Never retries.
//   placed     valid 201 with a database order id: safe to clear the cart
//   rejected   the server answered with an error: nothing was saved
//   uncertain  no clear answer (connection lost, timeout, unreadable 2xx):
//              the order may or may not exist
export async function submitOrder(payload, { timeoutMs = ORDER_TIMEOUT_MS } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const { status, body } = await postJson('orders', payload, { signal: controller.signal })
    const orderId = body?.orderId
    if (status !== 201 || !Number.isInteger(orderId) || orderId <= 0) return { outcome: 'uncertain' }
    return { outcome: 'placed', orderId, totalMinor: toMinorUnits(body.total_amount) }
  } catch (error) {
    if (error instanceof ApiError && error.status >= 400) {
      return { outcome: 'rejected', status: error.status, message: error.kind === 'http' ? error.message : null }
    }
    return { outcome: 'uncertain' }
  } finally {
    clearTimeout(timer)
  }
}
