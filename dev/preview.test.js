import { describe, expect, it } from 'vitest'
import { demoTotal } from './preview.js'

const order = { customer_name: 'Demo', items: [{ dish_id: 4, quantity: 1 }, { dish_id: 7, quantity: 1 }] }

describe('offline storefront demo', () => {
  it('computes the total without trusting the submitted amount', () => {
    expect(demoTotal({ ...order, total: 1 })).toBe('2250.00')
  })
  it('rejects missing dishes, duplicates and empty names', () => {
    expect(() => demoTotal({ ...order, items: [{ dish_id: 99, quantity: 1 }] })).toThrow()
    expect(() => demoTotal({ ...order, items: [...order.items, order.items[0]] })).toThrow()
    expect(() => demoTotal({ ...order, customer_name: '  ' })).toThrow()
  })
})
