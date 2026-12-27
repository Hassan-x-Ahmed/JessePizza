import { describe, expect, it } from 'vitest'
import { createPreview } from './preview.js'

const order = { customer_name: 'Demo', items: [{ dish_id: 4, quantity: 1 }, { dish_id: 7, quantity: 1 }] }

describe('offline storefront demo', () => {
  it('computes its own totals and shows checkout first in admin', () => {
    const api = createPreview()
    const [status, receipt] = api('POST', '/orders', { ...order, total: 1 })
    expect(status).toBe(201)
    expect(receipt.total_amount).toBe('2250.00')
    const newest = api('GET', '/orders')[1][0]
    expect(newest.id).toBe(receipt.orderId)
    expect(newest.items).toHaveLength(2)
    expect(api('PUT', '/orders/' + newest.id + '/status', { status: 'delivered' })[0]).toBe(200)
    expect(api('GET', '/orders')[1][0].status).toBe('delivered')
  })

  it('rejects missing dishes, duplicates and empty names', () => {
    const api = createPreview()
    expect(api('POST', '/orders', { ...order, items: [{ dish_id: 99, quantity: 1 }] })[0]).toBe(400)
    expect(api('POST', '/orders', { ...order, items: [...order.items, order.items[0]] })[0]).toBe(400)
    expect(api('POST', '/orders', { ...order, customer_name: '  ' })[0]).toBe(400)
    expect(api('GET', '/orders')[1]).toHaveLength(3)
  })

  it('shares menu edits while protecting past receipts and resetting between sessions', () => {
    const api = createPreview()
    const [, dish] = api('POST', '/menu', { name: 'Test dish', category: 'Sides', price: '250' })
    expect(api('GET', '/menu')[1]).toHaveLength(9)
    expect(api('DELETE', '/menu/' + dish.id)[0]).toBe(200)
    expect(api('GET', '/menu/' + dish.id)[0]).toBe(404)
    api('PUT', '/menu/4', { price: '250', is_available: false })
    expect(api('GET', '/menu/4')[1].is_available).toBe(0)
    expect(api('POST', '/orders', order)[0]).toBe(400)
    expect(api('DELETE', '/menu/4')[0]).toBe(409)
    expect(api('GET', '/orders')[1][0].total_amount).toBe('2250.00')
    expect(createPreview()('GET', '/menu/4')[1].is_available).toBe(1)
  })
})
