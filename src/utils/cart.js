import { orderCapabilities } from '../config/ordering.js'
import { buildSelectedItem, maxQuantityFor, selectionFromItem, validateSelection } from './customize.js'

// Cart rules, kept free of React so they can be tested and explained alone.
// A line is a selected item (see customize.js) plus:
//   id      stable line id, so editing a line keeps its place and focus
//   status  'ok' | 'unavailable' (sold out or removed since it was added)
//   previousUnitPriceMinor  set when the menu price changed after adding
// All money is integer minor units (cents or paisa); no tax or delivery.

export function createCart(capabilities = orderCapabilities) {
  return { lines: [], nextId: 1, notice: '', capabilities }
}

const errorsFor = (dish, selection) => Object.keys(validateSelection(dish, selection))

// Re-prices a selection against the dish as the menu describes it now.
// Returns null if the dish can no longer be ordered this way.
function freshLine(dish, item, capabilities) {
  if (!dish || dish.id !== item.dishId || !dish.available) return null
  const selection = selectionFromItem(item)
  selection.quantity = Math.min(selection.quantity, maxQuantityFor(dish))
  if (errorsFor(dish, selection).length) return null
  const line = buildSelectedItem(dish, selection, capabilities)
  return line.unsupported.length ? null : line
}

function addLine(state, dish, item) {
  const line = freshLine(dish, item, state.capabilities)
  if (!line) {
    const reason = dish?.available ? 'can’t be ordered online with these choices' : 'is sold out'
    return { ...state, notice: `${item.name} ${reason}.` }
  }
  if (state.lines.some((existing) => existing.currency !== line.currency)) {
    return { ...state, notice: `${line.name} is priced in a different currency and can’t be added.` }
  }

  const existing = state.lines.find((l) => l.key === line.key && l.status === 'ok')
  if (existing) {
    // A plain dish may appear only once. Identical custom configurations merge.
    if (existing.maxQuantity === 1) return { ...state, notice: `${line.name} is already in your order.` }
    const quantity = Math.min(existing.quantity + line.quantity, existing.maxQuantity)
    return {
      ...state,
      lines: state.lines.map((l) => (l.id === existing.id ? withQuantity(l, quantity) : l)),
      notice: `${line.name} quantity is now ${quantity}.`,
    }
  }

  const added = { ...line, id: state.nextId, status: 'ok', previousUnitPriceMinor: null }
  return { ...state, lines: [...state.lines, added], nextId: state.nextId + 1, notice: `Added ${line.name} to your order.` }
}

function withQuantity(line, quantity) {
  const clamped = Math.max(1, Math.min(quantity, line.maxQuantity))
  return { ...line, quantity: clamped, lineTotalMinor: line.unitPriceMinor * clamped }
}

// Edits a line in place. If the new choices match another line, they merge.
function replaceLine(state, lineId, dish, item) {
  const old = state.lines.find((l) => l.id === lineId)
  const line = old && freshLine(dish, item, state.capabilities)
  if (!line) return { ...state, notice: `${item.name} couldn’t be updated.` }

  const twin = state.lines.find((l) => l.id !== lineId && l.key === line.key && l.status === 'ok')
  if (twin) {
    const lines = state.lines
      .filter((l) => l.id !== lineId)
      .map((l) => (l.id === twin.id ? withQuantity(l, l.quantity + line.quantity) : l))
    return { ...state, lines, notice: `Updated ${line.name}; it matched another line, so they were combined.` }
  }
  const lines = state.lines.map((l) => (l.id === lineId ? { ...line, id: lineId, status: 'ok', previousUnitPriceMinor: null } : l))
  return { ...state, lines, notice: `Updated ${line.name}.` }
}

// Checks every line against fresh menu data: sold-out or removed dishes are
// marked unavailable, changed prices are updated and flagged.
// Returns { lines, changed }; `lines` is the same array when nothing changed.
export function checkLines(current, dishes, capabilities = orderCapabilities) {
  let changed = false
  const lines = current.map((line) => {
    const fresh = freshLine(
      dishes.find((dish) => dish.id === line.dishId),
      line,
      capabilities,
    )
    const next = fresh
      ? {
          ...fresh,
          id: line.id,
          status: 'ok',
          previousUnitPriceMinor:
            fresh.unitPriceMinor !== line.unitPriceMinor ? line.unitPriceMinor : line.previousUnitPriceMinor,
        }
      : { ...line, status: 'unavailable' }
    if (JSON.stringify(next) !== JSON.stringify(line)) changed = true
    return next
  })
  return { lines: changed ? lines : current, changed }
}

function syncLines(state, dishes) {
  const { lines, changed } = checkLines(state.lines, dishes, state.capabilities)
  if (!changed) return state
  return { ...state, lines, notice: 'Your order was updated to match the latest menu.' }
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'add':
      return addLine(state, action.dish, action.item)
    case 'replace':
      return replaceLine(state, action.lineId, action.dish, action.item)
    case 'quantity': {
      const line = state.lines.find((l) => l.id === action.lineId)
      if (!line || line.status !== 'ok') return state
      const next = withQuantity(line, action.quantity)
      return {
        ...state,
        lines: state.lines.map((l) => (l.id === line.id ? next : l)),
        notice: `${line.name} quantity ${next.quantity}.`,
      }
    }
    case 'remove': {
      const line = state.lines.find((l) => l.id === action.lineId)
      if (!line) return state
      return { ...state, lines: state.lines.filter((l) => l.id !== line.id), notice: `Removed ${line.name}.` }
    }
    case 'sync':
      return syncLines(state, action.dishes)
    // Only after a confirmed order (valid HTTP 201).
    case 'clear':
      return { ...state, lines: [], notice: 'Your order was placed. The cart is now empty.' }
    default:
      return state
  }
}

// Totals count only lines that can still be ordered.
export const orderableLines = (lines) => lines.filter((line) => line.status === 'ok')

export const cartCount = (lines) => orderableLines(lines).reduce((count, line) => count + line.quantity, 0)

export const cartSubtotalMinor = (lines) =>
  orderableLines(lines).reduce((sum, line) => sum + line.unitPriceMinor * line.quantity, 0)

// Short description of a line's choices, e.g. "Medium 14" · Buttered garlic".
export const lineDetails = (line) =>
  [line.variant?.name, ...line.options.map((option) => option.name), line.instructions && `“${line.instructions}”`]
    .filter(Boolean)
    .join(' · ')
