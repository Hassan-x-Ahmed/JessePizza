import { INSTRUCTIONS_MAX_LENGTH, orderCapabilities, quantityLimits } from '../config/ordering.js'

// Pure helpers for the product customization screen. A "selection" is the
// visitor's in-progress choice; a "selected item" is the normalized object
// handed to the cart (ticket 03).

export const isCustomizable = (dish) => dish.variants.length > 0 || dish.optionGroups.length > 0

export const maxQuantityFor = (dish) => (isCustomizable(dish) ? quantityLimits.customizable : quantityLimits.basic)

export function initialSelection(dish) {
  const available = dish.variants.filter((variant) => variant.available)
  const variant = available.find((v) => v.isDefault) ?? (available.length === 1 ? available[0] : null)
  const options = {}
  for (const group of dish.optionGroups) {
    options[group.id] = group.options
      .filter((option) => option.isDefault && option.available)
      .slice(0, group.maxSelect)
      .map((option) => option.id)
  }
  return { variantId: variant?.id ?? null, options, quantity: 1, instructions: '' }
}

// Radio groups replace the choice; checkbox groups toggle it within maxSelect.
export function toggleOption(selection, group, optionId) {
  const current = selection.options[group.id] ?? []
  let next
  if (group.maxSelect === 1) next = [optionId]
  else if (current.includes(optionId)) next = current.filter((id) => id !== optionId)
  else if (current.length < group.maxSelect) next = [...current, optionId]
  else next = current
  return { ...selection, options: { ...selection.options, [group.id]: next } }
}

function chosenOptions(dish, selection) {
  return dish.optionGroups.flatMap((group) =>
    (selection.options[group.id] ?? [])
      .map((id) => group.options.find((option) => option.id === id))
      .filter(Boolean)
      .map((option) => ({ group, option })),
  )
}

export function unitPriceMinor(dish, selection) {
  const variant = dish.variants.find((v) => v.id === selection.variantId)
  const base = variant ? variant.priceMinor : dish.priceMinor
  return chosenOptions(dish, selection).reduce((sum, { option }) => sum + option.priceDeltaMinor, base)
}

// Returns { variant?: message, [groupId]: message, quantity?: message }.
export function validateSelection(dish, selection) {
  const errors = {}
  if (dish.variants.length > 0) {
    const variant = dish.variants.find((v) => v.id === selection.variantId)
    if (!variant) errors.variant = 'Choose a size.'
    else if (!variant.available) errors.variant = `${variant.name} is sold out. Choose another size.`
  }
  for (const group of dish.optionGroups) {
    const ids = selection.options[group.id] ?? []
    const unavailable = ids.some((id) => !group.options.find((option) => option.id === id)?.available)
    if (unavailable) errors[group.id] = 'One of these choices is sold out.'
    else if (ids.length < group.minSelect)
      errors[group.id] = group.minSelect === 1 ? 'Choose one.' : `Choose at least ${group.minSelect}.`
    else if (ids.length > group.maxSelect) errors[group.id] = `Choose up to ${group.maxSelect}.`
  }
  const max = maxQuantityFor(dish)
  if (!Number.isInteger(selection.quantity) || selection.quantity < 1 || selection.quantity > max)
    errors.quantity = `Quantity must be between 1 and ${max}.`
  if (selection.instructions.length > INSTRUCTIONS_MAX_LENGTH)
    errors.instructions = `Keep instructions under ${INSTRUCTIONS_MAX_LENGTH} characters.`
  return errors
}

// The normalized object the cart will store. `key` is identical for identical
// configurations, so the cart can merge them and keep different ones apart.
export function buildSelectedItem(dish, selection, capabilities = orderCapabilities) {
  const variant = dish.variants.find((v) => v.id === selection.variantId) ?? null
  const options = chosenOptions(dish, selection).map(({ group, option }) => ({
    groupId: group.id,
    groupName: group.name,
    optionId: option.id,
    name: option.name,
    priceDeltaMinor: option.priceDeltaMinor,
  }))
  const instructions = capabilities.instructions ? selection.instructions.trim() : ''
  const unit = unitPriceMinor(dish, selection)

  const unsupported = []
  if (variant && !capabilities.variants) unsupported.push('size')
  if (options.length && !capabilities.options) unsupported.push('options')

  const optionKey = options.map((o) => o.optionId).sort((a, b) => a - b).join(',')
  return {
    key: `dish:${dish.id}|size:${variant?.id ?? '-'}|options:${optionKey || '-'}|note:${instructions}`,
    dishId: dish.id,
    imageUrl: dish.imageUrl,
    name: dish.name,
    currency: dish.currency,
    variant: variant ? { id: variant.id, name: variant.name } : null,
    options,
    instructions,
    quantity: selection.quantity,
    maxQuantity: maxQuantityFor(dish),
    unitPriceMinor: unit,
    lineTotalMinor: unit * selection.quantity,
    // Non-empty when the live order API cannot accept this configuration yet.
    unsupported,
  }
}

// Rebuilds a selection from a selected item, to edit a cart line or to
// re-price it against fresh menu data.
export function selectionFromItem(item) {
  const options = {}
  for (const option of item.options) {
    options[option.groupId] = [...(options[option.groupId] ?? []), option.optionId]
  }
  return { variantId: item.variant?.id ?? null, options, quantity: item.quantity, instructions: item.instructions }
}
