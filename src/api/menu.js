import { localDishPhoto } from '../assets/index.js'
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

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const positiveId = (value) => (Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : null)

// Sizes (BE-04, proposed). Rows without an id, name or price are dropped.
export function normalizeVariants(list) {
  if (!Array.isArray(list)) return []
  return list
    .map((raw) => ({
      id: positiveId(raw?.id),
      name: text(raw?.name),
      priceMinor: toMinorUnits(raw?.price),
      available: isAvailableFlag(raw?.is_available),
      isDefault: raw?.is_default === true || raw?.is_default === 1,
    }))
    .filter((variant) => variant.id && variant.name && variant.priceMinor !== null)
}

// Option groups (BE-05, proposed). A free option has price_delta "0.00".
export function normalizeOptionGroups(list) {
  if (!Array.isArray(list)) return []
  return list
    .map((raw) => {
      const options = (Array.isArray(raw?.options) ? raw.options : [])
        .map((option) => ({
          id: positiveId(option?.id),
          name: text(option?.name),
          priceDeltaMinor: toMinorUnits(option?.price_delta ?? 0, { allowZero: true }),
          available: isAvailableFlag(option?.is_available),
          isDefault: option?.is_default === true || option?.is_default === 1,
        }))
        .filter((option) => option.id && option.name && option.priceDeltaMinor !== null)
      const minSelect = Math.max(0, Number.parseInt(raw?.min_select, 10) || 0)
      const maxSelect = Math.max(1, Number.parseInt(raw?.max_select, 10) || 1)
      return { id: positiveId(raw?.id), name: text(raw?.name), minSelect, maxSelect, options }
    })
    .filter((group) => group.id && group.name && group.options.length > 0 && group.minSelect <= group.maxSelect)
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
    imageUrl: resolveImageUrl(raw.image_url) ?? localDishPhoto(name),
    imageAlt: typeof raw.image_alt === 'string' ? raw.image_alt.trim() : '',
    // Only present once the backend supplies them (BE-04, BE-05).
    variants: normalizeVariants(raw.variants),
    optionGroups: normalizeOptionGroups(raw.option_groups),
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
