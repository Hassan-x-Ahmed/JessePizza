import { restaurant } from '../config/restaurant.js'
import { toMinorUnits } from '../utils/money.js'
import { API_ORIGIN, ApiError, getJson } from './http.js'

// MySQL BOOLEAN can arrive as true, 1 or "1". Boolean("0") would be true, so map explicitly.
export function isAvailableFlag(value) {
  return value === true || value === 1 || value === '1' || value === 'true'
}

// Image paths are optional (BE-03, proposed). Relative paths are served by the API.
export function resolveImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const url = value.trim()
  if (/^https?:\/\//i.test(url)) return url
  if (url.startsWith('/')) return `${API_ORIGIN}${url}`
  return null
}

// Turns one API row into the shape the UI uses, or null if it cannot be shown safely.
export function normalizeDish(raw) {
  const id = Number(raw?.id)
  const name = typeof raw?.name === 'string' ? raw.name.trim() : ''
  const priceMinor = toMinorUnits(raw?.price)
  if (!Number.isInteger(id) || id <= 0 || !name || priceMinor === null) return null

  const currency =
    typeof raw.currency === 'string' && /^[A-Z]{3}$/.test(raw.currency) ? raw.currency : restaurant.menuDataCurrency
  const category = typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : 'Other'

  return {
    id,
    name,
    category,
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    priceMinor,
    currency,
    available: isAvailableFlag(raw.is_available),
    imageUrl: resolveImageUrl(raw.image_url),
    imageAlt: typeof raw.image_alt === 'string' ? raw.image_alt.trim() : '',
    // Kept for later tickets (BE-04, BE-05); not used yet.
    variants: Array.isArray(raw.variants) ? raw.variants : [],
    optionGroups: Array.isArray(raw.option_groups) ? raw.option_groups : [],
  }
}

export async function fetchMenu({ signal } = {}) {
  const rows = await getJson('menu', { signal })
  if (!Array.isArray(rows)) {
    throw new ApiError('The menu came back in an unexpected format.', { kind: 'malformed' })
  }
  const dishes = rows.map(normalizeDish).filter(Boolean)
  return { dishes, skipped: rows.length - dishes.length }
}
