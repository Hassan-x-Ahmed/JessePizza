import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { normalizeDish } from '../../api/menu.js'
import { allCapabilities, basicRow, customizableRow } from '../../test/fixtures.js'
import ProductModal from './ProductModal.jsx'

const basic = normalizeDish(basicRow)
const custom = normalizeDish(customizableRow)

// Opens the dialog from a real button so focus return can be checked.
function Harness({ dish, ...props }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      {open && <ProductModal dish={dish} onClose={() => setOpen(false)} {...props} />}
    </>
  )
}

function open(dish, props) {
  render(<Harness dish={dish} {...props} />)
  const trigger = screen.getByRole('button', { name: 'Open' })
  trigger.focus()
  fireEvent.click(trigger)
  return screen.getByRole('dialog', { name: dish.name })
}

describe('ProductModal', () => {
  it('shows a simple backend product without invented options', () => {
    const dialog = open(basic)
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(within(dialog).queryAllByRole('group').filter((g) => g.tagName === 'FIELDSET')).toHaveLength(0)
    expect(within(dialog).queryByLabelText('Special instructions')).toBeNull()
    expect(within(dialog).queryByRole('button', { name: 'Increase quantity' })).toBeNull()
    expect(within(dialog).getByText('One per order for this dish.')).toBeTruthy()
    expect(within(dialog).getByRole('link', { name: /Call to order/ }).getAttribute('href')).toBe('tel:+17164383900')
    expect(within(dialog).queryByText(/Preview:/)).toBeNull()
  })

  it('focuses Close, closes on Escape and returns focus', () => {
    open(basic)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' }))
  })

  it('renders fixture sizes and option groups with live price', () => {
    const dialog = open(custom, { onAdd: vi.fn(), capabilities: allCapabilities })
    for (const legend of ['Size', 'Sauce', 'Crust', 'Toppings']) {
      expect(within(dialog).getByRole('group', { name: new RegExp(legend) })).toBeTruthy()
    }
    expect(within(dialog).getByRole('radio', { name: /Sheet/ }).disabled).toBe(true)
    const total = within(dialog).getByRole('status', { name: 'Total price' })
    expect(total.textContent).toContain('$16.00')

    fireEvent.click(within(dialog).getByRole('radio', { name: /Large|Small/ }))
    fireEvent.click(within(dialog).getByRole('checkbox', { name: /Pepperoni/ }))
    expect(total.textContent).toContain('$13.50')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Increase quantity' }))
    expect(total.textContent).toContain('$27.00')
  })

  it('limits toppings to max_select', () => {
    const dialog = open(custom, { capabilities: allCapabilities })
    fireEvent.click(within(dialog).getByRole('checkbox', { name: /Pepperoni/ }))
    fireEvent.click(within(dialog).getByRole('checkbox', { name: /Mushroom/ }))
    expect(within(dialog).getByRole('checkbox', { name: /Sausage/ }).disabled).toBe(true)
  })

  it('blocks submission until required groups are chosen and focuses the first error', () => {
    const onAdd = vi.fn()
    const dialog = open(custom, { onAdd, capabilities: allCapabilities })
    fireEvent.click(within(dialog).getByRole('button', { name: /Add to order/ }))
    expect(onAdd).not.toHaveBeenCalled()
    const crust = within(dialog).getByRole('group', { name: /Crust/ })
    expect(crust.getAttribute('aria-invalid')).toBe('true')
    expect(within(crust).getByText('Choose one.')).toBeTruthy()
    expect(document.activeElement).toBe(within(crust).getByRole('radio', { name: /Regular/ }))
  })

  it('hands a normalized selected item to onAdd', () => {
    const onAdd = vi.fn()
    const dialog = open(custom, { onAdd, capabilities: allCapabilities })
    fireEvent.click(within(dialog).getByRole('radio', { name: /Buttered garlic/ }))
    fireEvent.change(within(dialog).getByLabelText('Special instructions'), { target: { value: 'Well done' } })
    fireEvent.click(within(dialog).getByRole('button', { name: /Add to order/ }))
    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd.mock.calls[0][0]).toMatchObject({
      dishId: 40,
      variant: { id: 2 },
      instructions: 'Well done',
      unitPriceMinor: 1675,
      unsupported: [],
    })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('never offers live ordering for configurations the API cannot accept', () => {
    const dialog = open(custom, { onAdd: vi.fn() })
    expect(within(dialog).getByText(/Preview:/)).toBeTruthy()
    expect(within(dialog).queryByRole('button', { name: /Add to order/ })).toBeNull()
    expect(within(dialog).queryByLabelText('Special instructions')).toBeNull()
  })
})
