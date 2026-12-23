import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import CartProvider from '../../context/CartProvider.jsx'
import { allCapabilities, customizableRow } from '../../test/fixtures.js'
import MenuSection from '../menu/MenuSection.jsx'

// Test fixtures only, shaped like GET /api/menu rows (prices in backend units).
const rows = [
  { id: 1, name: 'Fixture Margherita', category: 'Test Pizzas', price: '1250.00', description: null, is_available: 1 },
  { id: 2, name: 'Fixture Pepperoni', category: 'Test Pizzas', price: '1550.50', description: null, is_available: 1 },
  { id: 7, name: 'Fixture Breadsticks', category: 'Test Sides', price: '650.00', description: null, is_available: 1 },
  { id: 3, name: 'Fixture Garlic Knots', category: 'Test Sides', price: '450.00', description: null, is_available: 0 },
]

function Harness({ capabilities }) {
  const [filter, setFilter] = useState({ category: null, keyword: null, query: '' })
  return (
    <CartProvider capabilities={capabilities}>
      <MenuSection filter={filter} onFilterChange={setFilter} />
    </CartProvider>
  )
}

async function setup(menu = rows, capabilities) {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify(menu)))))
  render(<Harness capabilities={capabilities} />)
  await screen.findAllByRole('article')
}

const panel = () => screen.getByRole('complementary', { name: 'My order' })

function addDish(name, label = 'Details') {
  fireEvent.click(screen.getByRole('button', { name: `${label}: ${name}` }))
  fireEvent.click(within(screen.getByRole('dialog', { name })).getByRole('button', { name: 'Add to order' }))
}

describe('shopping cart', () => {
  it('starts empty', async () => {
    await setup()
    expect(within(panel()).getByText('Your order is empty.')).toBeTruthy()
    expect(within(panel()).getByText('0 items')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /View order/ })).toBeNull()
  })

  it('adds dishes from the product dialog with a live count and subtotal', async () => {
    await setup()
    addDish('Fixture Margherita')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(within(panel()).getByRole('heading', { name: 'Fixture Margherita' })).toBeTruthy()
    expect(within(panel()).getByText('1 item')).toBeTruthy()
    expect(within(panel()).getAllByText('Rs. 1,250')).toHaveLength(2) // line and subtotal
    // Plain dishes are limited to one, so no quantity control is shown.
    expect(within(panel()).queryByRole('group', { name: /Quantity/ })).toBeNull()
    expect(screen.getByText('✓ In your order')).toBeTruthy()
    expect(screen.getByText('Added Fixture Margherita to your order.')).toBeTruthy()
  })

  it('prevents adding the same plain dish twice', async () => {
    await setup()
    addDish('Fixture Margherita')
    fireEvent.click(screen.getByRole('button', { name: 'Details: Fixture Margherita' }))
    const dialog = screen.getByRole('dialog', { name: 'Fixture Margherita' })
    expect(within(dialog).getByRole('button', { name: 'Already in your order' }).disabled).toBe(true)
    expect(within(dialog).queryByRole('button', { name: 'Add to order' })).toBeNull()
  })

  it('cannot add unavailable dishes', async () => {
    await setup()
    expect(screen.getByRole('button', { name: 'Fixture Garlic Knots is sold out' }).disabled).toBe(true)
  })

  it('totals three dishes with reduce and updates after a removal', async () => {
    await setup()
    for (const name of ['Fixture Margherita', 'Fixture Pepperoni', 'Fixture Breadsticks']) addDish(name)
    expect(within(panel()).getByText('3 items')).toBeTruthy()
    expect(within(panel()).getByText('Rs. 3,450.50')).toBeTruthy()

    fireEvent.click(within(panel()).getByRole('button', { name: 'Remove Fixture Pepperoni' }))
    expect(within(panel()).getByText('2 items')).toBeTruthy()
    expect(within(panel()).getByText('Rs. 1,900')).toBeTruthy()
    // Focus moves to the running total instead of being lost.
    expect(document.activeElement.textContent).toContain('2 items')
  })

  it('keeps the order when the category changes', async () => {
    await setup()
    addDish('Fixture Margherita')
    fireEvent.click(screen.getByRole('button', { name: 'Test Sides' }))
    expect(screen.getByRole('article', { name: 'Fixture Margherita' })).toBeTruthy()
    expect(within(panel()).getByRole('heading', { name: 'Fixture Margherita' })).toBeTruthy()
  })

  it('enables Review order only when the cart can be ordered', async () => {
    await setup()
    addDish('Fixture Margherita')
    const review = within(panel()).getByRole('button', { name: /Review order/ })
    expect(review.disabled).toBe(false)
    fireEvent.click(review)
    expect(screen.getByRole('dialog', { name: 'Review your order' })).toBeTruthy()
  })

  it('opens an accessible order drawer from the mobile cart bar', async () => {
    await setup()
    addDish('Fixture Margherita')
    addDish('Fixture Breadsticks')
    const bar = screen.getByRole('button', { name: /View order/ })
    expect(bar.textContent).toContain('2 items')
    expect(bar.textContent).toContain('Rs. 1,900')

    bar.focus()
    fireEvent.click(bar)
    const drawer = screen.getByRole('dialog', { name: 'My order' })
    expect(document.activeElement).toBe(within(drawer).getByRole('button', { name: 'Close order' }))
    fireEvent.click(within(drawer).getByRole('button', { name: 'Remove Fixture Breadsticks' }))
    expect(within(drawer).getByText('1 item')).toBeTruthy()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /View order/ }))
  })

  describe('customized items (fixture data with every capability enabled)', () => {
    const menu = [...rows, customizableRow]
    const name = 'Fixture Build Your Own'

    function addPizza(crust, topping) {
      fireEvent.click(screen.getByRole('button', { name: `Choose size: ${name}` }))
      const dialog = screen.getByRole('dialog', { name })
      fireEvent.click(within(dialog).getByRole('radio', { name: new RegExp(crust) }))
      if (topping) fireEvent.click(within(dialog).getByRole('checkbox', { name: new RegExp(topping) }))
      fireEvent.click(within(dialog).getByRole('button', { name: 'Add to order' }))
    }

    it('keeps different configurations as separate lines with quantity controls', async () => {
      await setup(menu, allCapabilities)
      addPizza('Regular', 'Pepperoni')
      addPizza('Regular', 'Mushroom')
      addPizza('Regular', 'Pepperoni')
      const lines = within(panel()).getAllByRole('heading', { name })
      expect(lines).toHaveLength(2)
      expect(within(panel()).getByText('3 items')).toBeTruthy()

      const [first] = within(panel()).getAllByRole('button', { name: `Increase quantity of ${name}` })
      fireEvent.click(first)
      expect(within(panel()).getByText('4 items')).toBeTruthy()
      // 3 × (16.00 + 1.50) + (16.00 + 1.50)
      expect(within(panel()).getByText('$70.00')).toBeTruthy()
    })

    it('edits a line through the product dialog', async () => {
      await setup(menu, allCapabilities)
      addPizza('Regular', 'Pepperoni')
      fireEvent.click(within(panel()).getByRole('button', { name: `Edit ${name}` }))
      const dialog = screen.getByRole('dialog', { name })
      expect(within(dialog).getByRole('checkbox', { name: /Pepperoni/ }).checked).toBe(true)
      fireEvent.click(within(dialog).getByRole('radio', { name: /Buttered garlic/ }))
      fireEvent.click(within(dialog).getByRole('button', { name: 'Update order' }))
      expect(within(panel()).getByText(/Buttered garlic · Pepperoni/)).toBeTruthy()
      expect(within(panel()).getAllByRole('heading', { name })).toHaveLength(1)
    })
  })
})
