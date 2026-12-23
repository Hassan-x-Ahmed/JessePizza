import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiBase } from './http.js'
import { fetchMenu, isAvailableFlag, normalizeDish } from './menu.js'

const row = {
  id: 1,
  name: 'Test Dish',
  category: 'Test Category',
  price: '1250.00',
  description: 'A test description',
  is_available: 1,
}

function respond(status, body) {
  return vi.fn(() => Promise.resolve(new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })))
}

afterEach(() => vi.unstubAllGlobals())

describe('apiBase', () => {
  it('appends /api exactly once and trims slashes', () => {
    expect(apiBase(undefined)).toBe('http://localhost:4000/api')
    expect(apiBase('http://localhost:4000/')).toBe('http://localhost:4000/api')
    expect(apiBase('https://example.test/api/')).toBe('https://example.test/api')
    expect(apiBase(' https://example.test// ')).toBe('https://example.test/api')
  })
})

describe('isAvailableFlag', () => {
  it('maps database flags explicitly', () => {
    expect(isAvailableFlag(true)).toBe(true)
    expect(isAvailableFlag(1)).toBe(true)
    expect(isAvailableFlag('1')).toBe(true)
    expect(isAvailableFlag(false)).toBe(false)
    expect(isAvailableFlag(0)).toBe(false)
    expect(isAvailableFlag('0')).toBe(false)
    expect(isAvailableFlag(undefined)).toBe(false)
  })
})

describe('normalizeDish', () => {
  it('keeps the fields and uses the backend currency', () => {
    expect(normalizeDish(row)).toMatchObject({
      id: 1,
      name: 'Test Dish',
      category: 'Test Category',
      description: 'A test description',
      priceMinor: 125000,
      currency: 'PKR',
      available: true,
      imageUrl: null,
      variants: [],
      optionGroups: [],
    })
  })

  it('accepts a null description and a sold-out "0" flag', () => {
    const dish = normalizeDish({ ...row, description: null, is_available: '0' })
    expect(dish.description).toBe('')
    expect(dish.available).toBe(false)
  })

  it('rejects rows that would show a free or unnamed dish', () => {
    expect(normalizeDish({ ...row, price: null })).toBeNull()
    expect(normalizeDish({ ...row, price: '0.00' })).toBeNull()
    expect(normalizeDish({ ...row, name: ' ' })).toBeNull()
    expect(normalizeDish({ ...row, id: 'x' })).toBeNull()
  })

  it('reads future currency and image fields when present', () => {
    const dish = normalizeDish({ ...row, currency: 'USD', image_url: '/images/dishes/test.webp', image_alt: 'Test' })
    expect(dish.currency).toBe('USD')
    expect(dish.imageUrl).toBe('http://localhost:4000/images/dishes/test.webp')
    expect(normalizeDish({ ...row, image_url: 'data:image/png;base64,AAAA' }).imageUrl).toBeNull()
  })
})

describe('fetchMenu', () => {
  it('requests /api/menu and drops unusable rows', async () => {
    vi.stubGlobal('fetch', respond(200, [row, { ...row, id: 2, price: 'free' }]))
    const result = await fetchMenu()
    expect(fetch).toHaveBeenCalledWith('http://localhost:4000/api/menu', expect.any(Object))
    expect(result.dishes).toHaveLength(1)
    expect(result.skipped).toBe(1)
  })

  it('reports server errors, unreadable bodies, wrong shapes and network loss', async () => {
    vi.stubGlobal('fetch', respond(500, { error: 'Failed to load menu from database' }))
    await expect(fetchMenu()).rejects.toMatchObject({ kind: 'http', status: 500 })

    vi.stubGlobal('fetch', respond(200, '<html>'))
    await expect(fetchMenu()).rejects.toMatchObject({ kind: 'malformed' })

    vi.stubGlobal('fetch', respond(200, { dishes: [] }))
    await expect(fetchMenu()).rejects.toMatchObject({ kind: 'malformed' })

    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    await expect(fetchMenu()).rejects.toMatchObject({ kind: 'network' })
  })
})

it('uses a dish-specific local photo only when a menu URL is absent', () => {
  const pizza = { id: 9, name: 'Pepperoni Feast', price: '12.50', is_available: 1 }
  expect(normalizeDish(pizza).imageUrl).toBeTruthy()
  const url = 'https://example.com/pepperoni.jpg'
  expect(normalizeDish({ ...pizza, image_url: url }).imageUrl).toBe(url)
})
