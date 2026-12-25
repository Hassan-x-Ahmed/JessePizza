import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import App from '../../App.jsx'
import CartProvider from '../../context/CartProvider.jsx'
import MenuSection from './MenuSection.jsx'

// Test fixtures only. Shaped like the backend's GET /api/menu rows.
const rows = [
  { id: 1, name: 'Fixture Margherita', category: 'Test Pizzas', price: '1250.00', description: 'Tomato and basil', is_available: 1 },
  { id: 2, name: 'Fixture Pepperoni', category: 'Test Pizzas', price: '1550.50', description: null, is_available: '1' },
  { id: 3, name: 'Fixture Garlic Bread', category: 'Test Sides', price: '650.00', description: 'Garlic butter', is_available: 0 },
]

function json(body, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }))
}

function Harness() {
  const [filter, setFilter] = useState({ category: null, keyword: null, query: '' })
  return (
    <CartProvider>
      <MenuSection filter={filter} onFilterChange={setFilter} />
    </CartProvider>
  )
}

const dishNames = () => screen.queryAllByRole('article').map((card) => card.getAttribute('aria-label'))

describe('MenuSection', () => {
  it('matches ingredients and category names without a second fetch', async () => {
    const api = vi.fn(() => json(rows))
    vi.stubGlobal('fetch', api)
    render(<Harness />)
    await screen.findByRole('article', { name: 'Fixture Margherita' })
    const search = screen.getByRole('searchbox')
    fireEvent.change(search, { target: { value: 'basil' } })
    expect(dishNames()).toEqual(['Fixture Margherita'])
    fireEvent.change(search, { target: { value: 'sides' } })
    expect(dishNames()).toEqual(['Fixture Garlic Bread'])
    expect(api).toHaveBeenCalledTimes(1)
  })

  it('shows a loading state, then the dishes from the API', async () => {
    let resolve
    vi.stubGlobal('fetch', vi.fn(() => new Promise((r) => (resolve = r))))
    render(<Harness />)

    expect(screen.getByRole('status').textContent).toMatch(/Loading the menu/)
    resolve(new Response(JSON.stringify(rows)))

    expect(await screen.findByRole('article', { name: 'Fixture Margherita' })).toBeTruthy()
    expect(dishNames()).toEqual(['Fixture Margherita', 'Fixture Pepperoni', 'Fixture Garlic Bread'])
    expect(screen.getByText('Rs. 1,250')).toBeTruthy()
    expect(screen.getByText('Rs. 1,550.50')).toBeTruthy()
  })

  it('marks sold-out dishes and keeps them visible', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json(rows)))
    render(<Harness />)
    const card = await screen.findByRole('article', { name: 'Fixture Garlic Bread' })
    expect(within(card).getAllByText('Sold out').length).toBeGreaterThan(0)
  })

  it('jumps to category headings without hiding other dishes or fetching again', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json([...rows, { ...rows[0], id: 4, name: 'Fixture Wings', category: 'New Category' }])))
    render(<Harness />)
    await screen.findByRole('article', { name: 'Fixture Margherita' })

    const group = within(screen.getByRole('group', { name: 'Jump to category' }))
    expect(group.getAllByRole('button').map((b) => b.textContent)).toEqual(['All', 'Test Pizzas', 'Test Sides', 'New Category'])

    fireEvent.click(group.getByRole('button', { name: 'Test Sides' }))
    expect(document.activeElement.textContent).toBe('Test Sides')
    expect(dishNames()).toHaveLength(4)
    expect(group.getByRole('button', { name: 'Test Sides' }).getAttribute('aria-current')).toBe('location')
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('searches by name and offers a reset when nothing matches', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json(rows)))
    render(<Harness />)
    await screen.findByRole('article', { name: 'Fixture Margherita' })
    const search = screen.getByRole('searchbox', { name: 'Search menu' })

    fireEvent.change(search, { target: { value: 'pepper' } })
    expect(dishNames()).toEqual(['Fixture Pepperoni'])
    expect(screen.queryByRole('heading', { name: 'Test Sides' })).toBeNull()

    fireEvent.change(search, { target: { value: 'zzz' } })
    expect(screen.getByText('No dishes match')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(dishNames()).toHaveLength(3)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('shows a friendly error and recovers with Try again', async () => {
    const fetchMock = vi.fn().mockReturnValueOnce(json({ error: 'Failed to load menu from database' }, 500)).mockReturnValueOnce(json(rows))
    vi.stubGlobal('fetch', fetchMock)
    render(<Harness />)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toMatch(/couldn’t load the menu/)
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('article', { name: 'Fixture Margherita' })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('handles network loss and an empty database separately', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    const { unmount } = render(<Harness />)
    expect((await screen.findByRole('alert')).textContent).toMatch(/couldn’t reach the menu/)
    unmount()

    vi.stubGlobal('fetch', vi.fn(() => json([])))
    render(<Harness />)
    expect(await screen.findByText('The menu is empty right now')).toBeTruthy()
  })
})

describe('Homepage category cards', () => {
  it('keep all categories visible', async () => {
    const withSecondPizza = [...rows, { ...rows[0], id: 5, name: 'Fixture Deep Dish', category: 'Specialty Pizza' }]
    vi.stubGlobal('fetch', vi.fn(() => json(withSecondPizza)))
    render(<App />)
    await screen.findByRole('article', { name: 'Fixture Margherita' })

    const showcase = screen.getByRole('heading', { name: 'What’s cooking?' }).closest('section')
    fireEvent.click(within(showcase).getByRole('link', { name: 'Pizza' }))

    const group = within(screen.getByRole('group', { name: 'Jump to category' }))
    expect(screen.getByRole('heading', { name: 'Specialty Pizza' })).toBeTruthy()
    expect(dishNames()).toHaveLength(4)

    fireEvent.click(group.getByRole('button', { name: 'Test Sides' }))
    expect(document.activeElement.textContent).toBe('Test Sides')
    expect(dishNames()).toHaveLength(4)
  })

  it('say so when the category is not on the menu', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json(rows)))
    render(<App />)
    await screen.findByRole('article', { name: 'Fixture Margherita' })

    const showcase = screen.getByRole('heading', { name: 'What’s cooking?' }).closest('section')
    fireEvent.click(within(showcase).getByRole('link', { name: 'Wings' }))

    expect(screen.getByText(/Wings aren’t on the online menu yet/)).toBeTruthy()
    expect(dishNames()).toHaveLength(3)
  })

  it('opens product details from a card and disables sold-out dishes', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json(rows)))
    render(<Harness />)
    fireEvent.click(await screen.findByRole('button', { name: 'Details: Fixture Margherita' }))
    expect(screen.getByRole('dialog', { name: 'Fixture Margherita' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Fixture Garlic Bread is sold out' }).disabled).toBe(true)
  })
})
