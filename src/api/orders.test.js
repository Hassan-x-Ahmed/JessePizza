import { describe, expect, it, vi } from 'vitest'
import { buildOrderPayload, submitOrder, validateCustomerName } from './orders.js'

const reply = (body, status) => Promise.resolve(new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }))
const payload = { customer_name: 'Test Customer', items: [{ dish_id: 1, quantity: 1 }], total: 1250 }

describe('customer name', () => {
  it('requires a name of at most 120 characters after trimming', () => {
    expect(validateCustomerName('   ')).toMatch(/enter your name/)
    expect(validateCustomerName('a'.repeat(120))).toBeNull()
    expect(validateCustomerName(` ${'a'.repeat(120)} `)).toBeNull()
    expect(validateCustomerName('a'.repeat(121))).toMatch(/120 characters/)
    // Characters, not UTF-16 units: 120 emoji are allowed.
    expect(validateCustomerName('🍕'.repeat(120))).toBeNull()
  })
})

describe('buildOrderPayload', () => {
  it('sends customer_name, dish_id and quantity per item, and the estimated total', () => {
    const lines = [
      { dishId: 1, quantity: 1, unitPriceMinor: 125000 },
      { dishId: 40, quantity: 3, unitPriceMinor: 175 },
    ]
    expect(buildOrderPayload('  Test Customer ', lines, 125525)).toEqual({
      customer_name: 'Test Customer',
      items: [
        { dish_id: 1, quantity: 1 },
        { dish_id: 40, quantity: 3 },
      ],
      total: 1255.25,
    })
  })
})

describe('submitOrder', () => {
  it('posts JSON once and reports the database order id and server total', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply({ orderId: 42, message: 'Order #42 placed!', total_amount: 1250 }, 201)))
    await expect(submitOrder(payload)).resolves.toEqual({ outcome: 'placed', orderId: 42, totalMinor: 125000 })
    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('http://localhost:4000/api/orders')
    expect(init.method).toBe('POST')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(init.body)).toEqual(payload)
  })

  it('accepts a decimal-string total', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply({ orderId: 7, total_amount: '3450.50' }, 201)))
    expect((await submitOrder(payload)).totalMinor).toBe(345050)
  })

  it.each([
    ['a 201 without an order id', () => reply({ message: 'ok' }, 201)],
    ['a 201 with a non-integer id', () => reply({ orderId: '42' }, 201)],
    ['an unreadable 201', () => reply('<html>', 201)],
    ['a 200 instead of 201', () => reply({ orderId: 42 }, 200)],
    ['a lost connection', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('treats %s as uncertain and does not retry', async (_, response) => {
    vi.stubGlobal('fetch', vi.fn(response))
    expect((await submitOrder(payload)).outcome).toBe('uncertain')
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('treats a timeout as uncertain', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((_, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))))),
    )
    expect((await submitOrder(payload, { timeoutMs: 10 })).outcome).toBe('uncertain')
  })

  it.each([
    [400, { error: 'Classic Margherita is currently sold out' }, 'Classic Margherita is currently sold out'],
    [404, { error: 'Dish with id 9 not found' }, 'Dish with id 9 not found'],
    [500, { error: 'Failed to place order' }, 'Failed to place order'],
    [502, '<html>Bad gateway</html>', null],
  ])('reports HTTP %i as rejected without retrying', async (status, body, message) => {
    vi.stubGlobal('fetch', vi.fn(() => reply(body, status)))
    expect(await submitOrder(payload)).toEqual({ outcome: 'rejected', status, message })
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
