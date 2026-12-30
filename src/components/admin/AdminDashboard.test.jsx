import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../../App.jsx'

const button = (name) => screen.getByRole('button', { name })
const click = (name) => fireEvent.click(button(name))
const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const pizza = { id: 1, name: 'Test pizza', category: 'Pizza', price: '250.25', is_available: 1 }
const order = {
  id: 7, customer_name: 'Test guest', created_at: '2026-12-26T11:00:00Z',
  status: 'pending', total_amount: '500.50',
  items: [{ id: 3, dish_name_snapshot: 'Test pizza', quantity: 2 }],
}

// Har test apni API responses deta hai. Asli restaurant ka data change nahi hota.
function api(menu = [pizza]) {
  const orders = [structuredClone(order)]
  const send = vi.fn(async (url, init) => {
    const body = init.body && JSON.parse(init.body)
    if (url.endsWith('/admin/login')) return Response.json({ token: 'test-session' })
    if (url.endsWith('/admin/logout')) return Response.json({ ok: true })
    if (url.endsWith('/menu') && !init.method) return Response.json(menu)
    if (url.endsWith('/orders') && !init.method) return Response.json(orders)
    if (url.endsWith('/orders') && init.method === 'POST') {
      orders.unshift({
        ...order, id: 8, customer_name: body.customer_name, total_amount: body.total,
        items: [{ id: 4, dish_name_snapshot: pizza.name, quantity: body.items[0].quantity }],
      })
      return Response.json({ orderId: 8, total_amount: body.total }, { status: 201 })
    }
    if (url.endsWith('/menu') && init.method === 'POST') menu.push({ ...body, id: 2, is_available: 1 })
    else if (url.endsWith('/menu/1') && init.method === 'PUT') menu[0] = { ...menu[0], ...body }
    else if (url.endsWith('/menu/2') && init.method === 'DELETE') menu.pop()
    else if (url.endsWith('/orders/7/status') && init.method === 'PUT') orders[0].status = body.status
    else return Response.json({ error: 'Unexpected action' }, { status: 400 })
    return Response.json({ ok: true })
  })
  vi.stubGlobal('fetch', send)
  return send
}

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.restoreAllMocks()
})

it('keeps the cart across portals, refreshes price and blocks sold-out dishes', async () => {
  api()
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Add to order: Test pizza' }))
  expect(button('Added: Test pizza').disabled).toBe(true)
  expect(screen.getByRole('link', { name: /Cart, 1 item/ })).toBeTruthy()
  signIn()
  await screen.findByText('Test pizza')
  click('Edit')
  fill('New price (Rs.)', '410')
  click('Save')
  await screen.findByText('Rs. 410')
  click('Back to shop')
  const panel = within(screen.getByRole('complementary', { name: 'My order' }))
  await panel.findByText(/Price updated/)
  expect(panel.getAllByText('Rs. 410')).toHaveLength(2)
  signIn()
  await screen.findByText('Test pizza')
  click('Edit')
  fill(/Availability/, 'no')
  click('Save')
  await screen.findByText('Sold out')
  click('Back to shop')
  expect((await screen.findByRole('button', { name: 'Test pizza is sold out' })).disabled).toBe(true)
  expect(await screen.findByRole('link', { name: /Cart, 0 items/ })).toBeTruthy()
})

it('adds a customer-visible dish and requires confirmation to delete it', async () => {
  api([])
  render(<App />)
  signIn()
  await screen.findByText('Dish name')
  fill('Dish name', 'Garlic toast')
  fill('Category', 'Sides')
  fill('Price (Rs.)', '300')
  click(/Add dish/)
  await screen.findByText('Garlic toast')
  click('Back to shop')
  await screen.findByRole('article', { name: 'Garlic toast' })
  signIn()
  await screen.findByText('Garlic toast')
  vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  click('Delete')
  expect(screen.getByText('Garlic toast')).toBeTruthy()
  click('Delete')
  await screen.findByText(/No dishes yet/)
  click('Back to shop')
  await screen.findByText('The menu is empty right now')
  expect(screen.queryByRole('article', { name: 'Garlic toast' })).toBeNull()
})

it('shows a new checkout first in admin and includes it in revenue', async () => {
  api()
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Add to order: Test pizza' }))
  const panel = screen.getByRole('complementary', { name: 'My order' })
  fireEvent.click(within(panel).getByRole('button', { name: /Review order/ }))
  fill('Your name', 'New guest')
  click('Place order')
  await screen.findByText('Order #8 placed!')
  click('Back to the menu')
  expect(screen.getByRole('link', { name: /Cart, 0 items/ })).toBeTruthy()
  signIn()
  await screen.findByText('Rs. 750.75')
  click('Orders')
  const newest = within(screen.getAllByRole('row')[1])
  expect(newest.getByText(/#8 · New guest/)).toBeTruthy()
  expect(newest.getByText('1 × Test pizza')).toBeTruthy()
  expect(newest.getByText('Rs. 250.25')).toBeTruthy()
})

it('shows order history and changes status in both directions', async () => {
  api()
  render(<App />)
  signIn()
  await screen.findByText('Rs. 500.50')
  click('Orders')
  expect(screen.getByText(/Test guest/)).toBeTruthy()
  expect(screen.getByText('2 × Test pizza')).toBeTruthy()
  click(/Mark delivered/)
  await screen.findByRole('button', { name: /Mark pending/ })
  click(/Mark pending/)
  await screen.findByRole('button', { name: /Mark delivered/ })
})

it('shows a recoverable error instead of zero revenue when the database is down', async () => {
  const send = api()
  render(<App />)
  send.mockResolvedValueOnce(Response.json({ token: 'test-session' })).mockResolvedValueOnce(Response.json({}, { status: 503 }))
  signIn()
  await screen.findByRole('alert')
  expect(screen.queryByText('Total revenue')).toBeNull()
  click('Refresh')
  await screen.findByText('Total revenue')
})

function signIn() {
  click('Admin')
  fill('Username', 'admin')
  fill('Password', 'test')
  click('Sign in')
}

it('guards the direct link, handles invalid credentials and signs out', async () => {
  window.history.replaceState(null, '', '#admin')
  const send = api()
  render(<App />)
  expect(screen.getByText('Admin login')).toBeTruthy()
  expect(send).not.toHaveBeenCalled()
  fill('Username', 'admin')
  fill('Password', 'incorrect')
  send.mockResolvedValueOnce(Response.json({}, { status: 401 }))
  click('Sign in')
  await screen.findByText('Incorrect username or password.')
  expect(screen.queryByText('Dashboard')).toBeNull()
  fill('Password', 'test')
  click('Sign in')
  await screen.findByText('Total revenue')
  expect(send.mock.calls.find(([url]) => url.endsWith('/orders'))[1].headers['X-Admin-Token']).toBe('test-session')
  click('Log out')
  expect(screen.getByText('Admin login')).toBeTruthy()
  expect(send.mock.calls.at(-1)[0]).toMatch(/admin\/logout$/)
  click('Back to shop')
  expect(button('Admin')).toBeTruthy()
})
