import { describe, expect, it } from 'vitest'
import { normalizeDish } from '../api/menu.js'
import { allCapabilities, basicRow, customizableRow } from '../test/fixtures.js'
import { cartCount, cartReducer, cartSubtotalMinor, createCart, lineDetails } from './cart.js'
import { buildSelectedItem, initialSelection, toggleOption } from './customize.js'

const dish = (row) => normalizeDish(row)
const margherita = dish(basicRow)
const pepperoni = dish({ ...basicRow, id: 2, name: 'Fixture Pepperoni', price: '1550.50' })
const sticks = dish({ ...basicRow, id: 7, name: 'Fixture Breadsticks', price: '650.00' })
const custom = dish(customizableRow)
const crust = custom.optionGroups.find((g) => g.name === 'Crust')
const toppings = custom.optionGroups.find((g) => g.name === 'Toppings')

const itemFor = (d, selection = initialSelection(d), capabilities = allCapabilities) =>
  buildSelectedItem(d, selection, capabilities)
const add = (state, d, item = itemFor(d)) => cartReducer(state, { type: 'add', dish: d, item })
const pizza = (extra = []) => {
  let selection = toggleOption(initialSelection(custom), crust, 111)
  for (const id of extra) selection = toggleOption(selection, toppings, id)
  return selection
}

describe('cart reducer', () => {
  it('adds dishes, counts them and totals with integer minor units', () => {
    let state = createCart()
    for (const d of [margherita, pepperoni, sticks]) state = add(state, d)
    expect(cartCount(state.lines)).toBe(3)
    expect(cartSubtotalMinor(state.lines)).toBe(125000 + 155050 + 65000)
    state = cartReducer(state, { type: 'remove', lineId: state.lines[1].id })
    expect(cartCount(state.lines)).toBe(2)
    expect(cartSubtotalMinor(state.lines)).toBe(190000)
    expect(state.notice).toBe('Removed Fixture Pepperoni.')
  })

  it('prevents a plain dish from being added twice', () => {
    const once = add(createCart(), margherita)
    const twice = add(once, margherita)
    expect(twice.lines).toHaveLength(1)
    expect(twice.lines[0].quantity).toBe(1)
    expect(twice.notice).toMatch(/already in your order/)
  })

  it('refuses sold-out dishes and configurations the order API cannot accept', () => {
    const soldOut = { ...margherita, available: false }
    expect(add(createCart(), soldOut).lines).toHaveLength(0)
    expect(add(createCart(), soldOut).notice).toMatch(/sold out/)
    // Default capabilities: sizes and options are not orderable yet.
    expect(add(createCart(), custom, itemFor(custom, pizza())).lines).toHaveLength(0)
  })

  it('refuses an item priced in a different currency from the cart', () => {
    const usd = { ...sticks, id: 9, currency: 'USD' }
    expect(add(add(createCart(), margherita), usd).lines).toHaveLength(1)
  })

  it('keeps distinct custom configurations apart and merges identical ones up to the limit', () => {
    let state = createCart(allCapabilities)
    state = add(state, custom, itemFor(custom, pizza([121])))
    state = add(state, custom, itemFor(custom, pizza([122])))
    expect(state.lines).toHaveLength(2)

    state = add(state, custom, itemFor(custom, { ...pizza([121]), quantity: 19 }))
    expect(state.lines).toHaveLength(2)
    expect(state.lines[0].quantity).toBe(20)
    expect(cartSubtotalMinor(state.lines)).toBe(20 * (1600 + 150) + (1600 + 150))
  })

  it('changes quantity within the allowed range', () => {
    let state = add(createCart(allCapabilities), custom, itemFor(custom, pizza()))
    const { id } = state.lines[0]
    state = cartReducer(state, { type: 'quantity', lineId: id, quantity: 3 })
    expect(state.lines[0]).toMatchObject({ quantity: 3, lineTotalMinor: 4800 })
    state = cartReducer(state, { type: 'quantity', lineId: id, quantity: 0 })
    expect(state.lines[0].quantity).toBe(1)
    state = cartReducer(state, { type: 'quantity', lineId: id, quantity: 99 })
    expect(state.lines[0].quantity).toBe(20)
  })

  it('edits a line in place, or combines it with an identical line', () => {
    let state = createCart(allCapabilities)
    state = add(state, custom, itemFor(custom, pizza([121])))
    state = add(state, custom, itemFor(custom, pizza([122])))
    const [first, second] = state.lines

    state = cartReducer(state, { type: 'replace', lineId: first.id, dish: custom, item: itemFor(custom, pizza([123])) })
    expect(state.lines.map((l) => l.id)).toEqual([first.id, second.id])
    expect(lineDetails(state.lines[0])).toBe('Medium 14" · Red sauce · Regular · Sausage')

    state = cartReducer(state, { type: 'replace', lineId: first.id, dish: custom, item: itemFor(custom, pizza([122])) })
    expect(state.lines).toHaveLength(1)
    expect(state.lines[0]).toMatchObject({ id: second.id, quantity: 2 })
  })

  it('follows menu price and availability changes', () => {
    let state = add(add(createCart(), margherita), pepperoni)
    const repriced = { ...margherita, priceMinor: 130000 }
    state = cartReducer(state, { type: 'sync', dishes: [repriced, { ...pepperoni, available: false }] })
    expect(state.lines[0]).toMatchObject({ unitPriceMinor: 130000, previousUnitPriceMinor: 125000, status: 'ok' })
    expect(state.lines[1].status).toBe('unavailable')
    expect(cartCount(state.lines)).toBe(1)
    expect(cartSubtotalMinor(state.lines)).toBe(130000)
    // Quantity changes are ignored for unavailable lines.
    expect(cartReducer(state, { type: 'quantity', lineId: state.lines[1].id, quantity: 2 })).toBe(state)

    // Back on the menu: orderable again. A dish missing from the menu is unavailable.
    state = cartReducer(state, { type: 'sync', dishes: [repriced, pepperoni] })
    expect(state.lines[1].status).toBe('ok')
    expect(cartReducer(state, { type: 'sync', dishes: [repriced] }).lines[1].status).toBe('unavailable')
  })

  it('returns the same state when the menu has not changed', () => {
    const state = add(createCart(), margherita)
    expect(cartReducer(state, { type: 'sync', dishes: [margherita] })).toBe(state)
  })
})
