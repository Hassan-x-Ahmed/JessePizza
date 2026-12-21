import { describe, expect, it } from 'vitest'
import { normalizeDish, normalizeOptionGroups, normalizeVariants } from '../api/menu.js'
import { allCapabilities, basicRow, customizableRow } from '../test/fixtures.js'
import {
  buildSelectedItem,
  initialSelection,
  isCustomizable,
  maxQuantityFor,
  toggleOption,
  unitPriceMinor,
  validateSelection,
} from './customize.js'

const basic = normalizeDish(basicRow)
const custom = normalizeDish(customizableRow)
const toppings = custom.optionGroups.find((group) => group.name === 'Toppings')
const crust = custom.optionGroups.find((group) => group.name === 'Crust')

describe('variant and option normalization', () => {
  it('keeps valid rows, allows free options and drops broken ones', () => {
    expect(normalizeVariants([{ id: 1, name: 'S', price: '9.00' }, { id: 2, name: '', price: '1' }, { name: 'X', price: '2' }])).toHaveLength(1)
    const groups = normalizeOptionGroups([
      { id: 1, name: 'Sauce', min_select: 1, max_select: 1, options: [{ id: 5, name: 'Red', price_delta: '0.00' }] },
      { id: 2, name: 'Empty', options: [] },
      { id: 3, name: 'Bad', min_select: 3, max_select: 1, options: [{ id: 6, name: 'A' }] },
    ])
    expect(groups).toHaveLength(1)
    expect(groups[0].options[0].priceDeltaMinor).toBe(0)
  })

  it('treats a plain backend row as a simple product', () => {
    expect(basic.variants).toEqual([])
    expect(basic.optionGroups).toEqual([])
    expect(isCustomizable(basic)).toBe(false)
    expect(maxQuantityFor(basic)).toBe(1)
    expect(isCustomizable(custom)).toBe(true)
  })
})

describe('selection', () => {
  it('starts from the default size and default options', () => {
    const selection = initialSelection(custom)
    expect(selection.variantId).toBe(2)
    expect(selection.options[10]).toEqual([101])
    expect(selection.options[11]).toEqual([])
    expect(selection.quantity).toBe(1)
  })

  it('replaces radio choices and caps checkbox choices at max_select', () => {
    let selection = toggleOption(initialSelection(custom), crust, 111)
    selection = toggleOption(selection, crust, 112)
    expect(selection.options[11]).toEqual([112])

    for (const id of [121, 122, 123]) selection = toggleOption(selection, toppings, id)
    expect(selection.options[12]).toEqual([121, 122])
    selection = toggleOption(selection, toppings, 121)
    expect(selection.options[12]).toEqual([122])
  })

  it('prices the size plus option deltas', () => {
    let selection = toggleOption(initialSelection(custom), crust, 112)
    selection = toggleOption(selection, toppings, 121)
    expect(unitPriceMinor(custom, selection)).toBe(1600 + 75 + 150)
    expect(unitPriceMinor(basic, initialSelection(basic))).toBe(125000)
  })

  it('reports required groups, sold-out sizes and quantity limits', () => {
    const selection = { ...initialSelection(custom), variantId: 3, quantity: 21 }
    const errors = validateSelection(custom, selection)
    expect(errors.variant).toMatch(/sold out/)
    expect(errors[11]).toBe('Choose one.')
    expect(errors.quantity).toMatch(/between 1 and 20/)
    expect(validateSelection(basic, initialSelection(basic))).toEqual({})
  })
})

describe('buildSelectedItem', () => {
  const complete = toggleOption(toggleOption(initialSelection(custom), crust, 112), toppings, 122)

  it('returns the normalized cart line for ticket 03', () => {
    const item = buildSelectedItem(custom, { ...complete, quantity: 2, instructions: ' Well done ' }, allCapabilities)
    expect(item).toMatchObject({
      dishId: 40,
      currency: 'USD',
      variant: { id: 2, name: 'Medium 14"' },
      instructions: 'Well done',
      quantity: 2,
      unitPriceMinor: 1600 + 75 + 150,
      lineTotalMinor: 2 * (1600 + 75 + 150),
      unsupported: [],
    })
    expect(item.options.map((o) => o.name)).toEqual(['Red sauce', 'Buttered garlic', 'Mushroom'])
  })

  it('gives equal keys to equal configurations and different keys otherwise', () => {
    const a = buildSelectedItem(custom, complete, allCapabilities)
    const reordered = { ...complete, options: { ...complete.options, 12: [122] } }
    expect(buildSelectedItem(custom, reordered, allCapabilities).key).toBe(a.key)
    const other = toggleOption(complete, toppings, 121)
    expect(buildSelectedItem(custom, other, allCapabilities).key).not.toBe(a.key)
  })

  it('flags configurations the live API cannot accept yet', () => {
    expect(buildSelectedItem(custom, complete).unsupported).toEqual(['size', 'options'])
    const simple = buildSelectedItem(basic, { ...initialSelection(basic), instructions: 'extra' })
    expect(simple.unsupported).toEqual([])
    expect(simple.instructions).toBe('')
    expect(simple.key).toBe('dish:1|size:-|options:-|note:')
  })
})
