import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import CartProvider from '../../context/CartProvider.jsx'
import MenuSection from '../menu/MenuSection.jsx'

// Test fixtures only, shaped like GET /api/menu rows (prices in backend units).
const rows = [
  { id: 1, name: 'Fixture Margherita', category: 'Test Pizzas', price: '1250.00', description: null, is_available: 1 },
  { id: 2, name: 'Fixture Pepperoni', category: 'Test Pizzas', price: '1550.50', description: null, is_available: 1 },
  { id: 7, name: 'Fixture Breadsticks', category: 'Test Sides', price: '650.00', description: null, is_available: 1 },
]
const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }))

// Routes GET /api/menu and POST /api/orders. `menus` are served in turn (last one repeats).
function api({ menus = [rows], order }) {
  let menuCall = 0
  const fn = vi.fn((url, init = {}) => {
    if (init.method === 'POST') return order(JSON.parse(init.body))
    return json(menus[Math.min(menuCall++, menus.length - 1)])
  })
  vi.stubGlobal('fetch', fn)
  return { posts: () => fn.mock.calls.filter(([, init]) => init?.method === 'POST') }
}

function Harness() {
  const [filter, setFilter] = useState({ category: null, keyword: null, query: '' })
  return (
    <CartProvider>
      <MenuSection filter={filter} onFilterChange={setFilter} />
    </CartProvider>
  )
}

const panel = () => screen.getByRole('complementary', { name: 'My order' })
const checkout = () => screen.getByRole('dialog', { name: /Review your order|Order placed|Order not confirmed/ })

async function startCheckout(dishes = ['Fixture Margherita', 'Fixture Breadsticks']) {
  render(<Harness />)
  await screen.findAllByRole('article')
  for (const name of dishes) {
    fireEvent.click(screen.getByRole('button', { name: `Details: ${name}` }))
    fireEvent.click(within(screen.getByRole('dialog', { name })).getByRole('button', { name: 'Add to order' }))
  }
  fireEvent.click(within(panel()).getByRole('button', { name: /Review order/ }))
  return checkout()
}

async function place(dialog, name = 'Test Customer') {
  fireEvent.change(within(dialog).getByLabelText('Your name'), { target: { value: name } })
  await act(async () => {
    fireEvent.click(within(dialog).getByRole('button', { name: 'Place order' }))
  })
}

describe('checkout', () => {
  it('reviews an editable, itemized order with the total', async () => {
    api({ order: () => json({}, 500) })
    const dialog = await startCheckout()
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(within(dialog).getByRole('heading', { name: 'Fixture Margherita' })).toBeTruthy()
    expect(within(dialog).getByText('Rs. 1,900')).toBeTruthy()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove Fixture Breadsticks' }))
    expect(within(dialog).getByText('Rs. 1,250', { selector: 'dd' })).toBeTruthy()
    expect(within(dialog).getByText(/not sent to the restaurant/)).toBeTruthy()
  })

  it('requires a name of up to 120 characters before sending anything', async () => {
    const { posts } = api({ order: () => json({ orderId: 1, total_amount: 1900 }, 201) })
    const dialog = await startCheckout()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Place order' }))
    const input = within(dialog).getByLabelText('Your name')
    expect(within(dialog).getByText('Please enter your name.')).toBeTruthy()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(input)

    fireEvent.change(input, { target: { value: 'a'.repeat(121) } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Place order' }))
    expect(within(dialog).getByText(/keep your name to 120 characters/)).toBeTruthy()
    expect(posts()).toHaveLength(0)
  })

  it('places the order once, shows the database order id and clears the cart', async () => {
    let resolveOrder
    const { posts } = api({ order: () => new Promise((resolve) => (resolveOrder = resolve)) })
    const dialog = await startCheckout()
    await place(dialog, '  Test Customer ')

    // Sending: button busy, a second click does nothing.
    const busy = within(dialog).getByRole('button', { name: /Placing your order/ })
    expect(busy.disabled).toBe(true)
    fireEvent.click(busy)
    fireEvent.submit(busy.closest('form'))
    expect(posts()).toHaveLength(1)
    expect(JSON.parse(posts()[0][1].body)).toEqual({
      customer_name: 'Test Customer',
      items: [
        { dish_id: 1, quantity: 1 },
        { dish_id: 7, quantity: 1 },
      ],
      total: 1900,
    })

    await act(async () => resolveOrder(new Response(JSON.stringify({ orderId: 42, message: 'Order #42 placed!', total_amount: 1900 }), { status: 201 })))
    expect(screen.getByRole('heading', { name: 'Order #42 placed!' })).toBeTruthy()
    expect(document.activeElement.textContent).toBe('Order #42 placed!')
    expect(within(checkout()).getByText(/Test Customer, your order has been recorded/)).toBeTruthy()
    expect(within(panel()).getByText('Your order is empty.')).toBeTruthy()

    fireEvent.click(within(checkout()).getByRole('button', { name: 'Back to the menu' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the server total when it differs from the estimate', async () => {
    api({ order: () => json({ orderId: 43, total_amount: '1950.00' }, 201) })
    await place(await startCheckout())
    expect(within(checkout()).getByText('Rs. 1,950')).toBeTruthy()
    expect(within(checkout()).getByText(/differs from the Rs. 1,900/)).toBeTruthy()
  })

  it('explains a 403 without leaking a raw status or losing the checkout', async () => {
    const { posts } = api({ order: () => json({ message: 'Forbidden' }, 403) })
    const dialog = await startCheckout()
    await place(dialog)
    const alert = within(dialog).getByRole('alert').textContent
    expect(alert).toContain('Online ordering is unavailable')
    expect(alert).not.toContain('403')
    expect(within(dialog).getByLabelText('Your name').value).toBe('Test Customer')
    expect(within(panel()).getByRole('heading', { name: 'Fixture Margherita' })).toBeTruthy()
    expect(posts()).toHaveLength(1)
  })

  it('keeps the cart and explains a rejected order without retrying', async () => {
    const soldOut = rows.map((r) => (r.id === 7 ? { ...r, is_available: 0 } : r))
    // Menu is fine at the pre-check, then the dish sells out before the insert.
    const { posts } = api({ menus: [rows, rows, soldOut], order: () => json({ error: 'Fixture Breadsticks is currently sold out' }, 400) })
    const dialog = await startCheckout()
    await place(dialog)
    expect(within(dialog).getByRole('alert').textContent).toContain('Your order was not placed.')
    expect(within(dialog).getByText('Fixture Breadsticks is currently sold out')).toBeTruthy()
    expect(posts()).toHaveLength(1)
    // Menu re-read after the rejection marks the line; ordering is blocked until it is removed.
    expect(within(dialog).getByText(/No longer available/)).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Place order' }).disabled).toBe(true)
    expect(within(panel()).getByRole('heading', { name: 'Fixture Margherita' })).toBeTruthy()
    // The menu card shows the same sold-out state as the cart.
    expect(screen.getByRole('button', { name: 'Fixture Breadsticks is sold out' }).disabled).toBe(true)
  })

  it('stops before sending when prices changed, so the customer can review', async () => {
    const repriced = rows.map((r) => (r.id === 1 ? { ...r, price: '1300.00' } : r))
    const { posts } = api({ menus: [rows, repriced], order: () => json({ orderId: 1 }, 201) })
    const dialog = await startCheckout()
    await place(dialog)
    expect(posts()).toHaveLength(0)
    expect(within(dialog).getByRole('alert').textContent).toMatch(/updated to match the latest menu/)
    expect(within(dialog).getByText(/Price updated \(was Rs. 1,250 each\)/)).toBeTruthy()
    expect(within(dialog).getByText('Rs. 1,950', { selector: 'dd' })).toBeTruthy()
  })

  it('sends nothing when the menu cannot be re-checked', async () => {
    let calls = 0
    const fn = vi.fn((url, init = {}) => {
      if (init.method === 'POST') return json({ orderId: 1 }, 201)
      return calls++ === 0 ? json(rows) : Promise.reject(new TypeError('Failed to fetch'))
    })
    vi.stubGlobal('fetch', fn)
    const dialog = await startCheckout()
    await place(dialog)
    expect(fn.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
    expect(within(dialog).getByRole('alert').textContent).toMatch(/nothing was sent/)
  })

  it('handles an uncertain outcome without retrying or clearing the cart', async () => {
    const { posts } = api({ order: () => Promise.reject(new TypeError('Failed to fetch')) })
    const dialog = await startCheckout()
    await place(dialog)
    expect(within(dialog).getByRole('heading', { name: 'We couldn’t confirm your order' })).toBeTruthy()
    expect(posts()).toHaveLength(1)
    expect(within(panel()).getByRole('heading', { name: 'Fixture Margherita' })).toBeTruthy()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Back to my order' }))
    expect(within(dialog).getByLabelText('Your name').value).toBe('Test Customer')
    expect(posts()).toHaveLength(1)
  })

  it('cannot place an empty order', async () => {
    api({ order: () => json({ orderId: 1 }, 201) })
    const dialog = await startCheckout(['Fixture Margherita'])
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove Fixture Margherita' }))
    expect(within(dialog).getByText('Your order is empty.')).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Place order' }).disabled).toBe(true)
  })
})
