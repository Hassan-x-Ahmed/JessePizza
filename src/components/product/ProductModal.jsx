import { useRef, useState } from 'react'
import { INSTRUCTIONS_MAX_LENGTH, orderCapabilities } from '../../config/ordering.js'
import { restaurant } from '../../config/restaurant.js'
import { useModalDialog } from '../../hooks/useModalDialog.js'
import {
  buildSelectedItem,
  initialSelection,
  maxQuantityFor,
  toggleOption,
  unitPriceMinor,
  validateSelection,
} from '../../utils/customize.js'
import { formatPrice } from '../../utils/money.js'
import ArtImage from '../common/ArtImage.jsx'
import { CloseIcon } from '../common/icons.jsx'
import ChoiceGroup from './ChoiceGroup.jsx'
import QuantityControl from './QuantityControl.jsx'

function groupHint(group) {
  if (group.minSelect >= 1 && group.maxSelect === 1) return 'Required · choose 1'
  if (group.minSelect >= 1) return `Required · choose ${group.minSelect} to ${group.maxSelect}`
  return group.maxSelect === 1 ? 'Optional' : `Optional · up to ${group.maxSelect}`
}

// Product customization. Desktop: centred modal, photo left, scrolling
// choices right, sticky footer. Phones: full-screen sheet.
// Only the sizes and options present in the dish data are shown.
// `onAdd(selectedItem)` comes from the cart. Without it, or when the order API
// cannot accept the chosen sizes or options, the visitor is offered a phone call.
// `initial` pre-fills an existing cart line for editing. `isInOrder(key)` stops a
// plain dish from being added twice.
export default function ProductModal({
  dish,
  onClose,
  onAdd,
  capabilities = orderCapabilities,
  initial,
  submitLabel = 'Add to order',
  isInOrder,
}) {
  const panelRef = useRef(null)
  const [selection, setSelection] = useState(() => initial ?? initialSelection(dish))
  const [errors, setErrors] = useState({})
  useModalDialog(true, onClose, panelRef)

  const max = maxQuantityFor(dish)
  const total = unitPriceMinor(dish, selection) * selection.quantity
  const price = formatPrice(total, dish.currency)
  const preview = buildSelectedItem(dish, selection, capabilities)
  const canOrder = Boolean(onAdd) && dish.available && preview.unsupported.length === 0
  const duplicate = !initial && max === 1 && Boolean(isInOrder?.(preview.key))
  const simple = !dish.variants.length && !dish.optionGroups.length && !capabilities.instructions
  const titleId = `product-${dish.id}-title`

  const update = (next) => {
    setSelection(next)
    if (Object.keys(errors).length) setErrors(validateSelection(dish, next))
  }

  function submit(event) {
    event.preventDefault()
    const found = validateSelection(dish, selection)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      panelRef.current.querySelector(`[data-group="${firstInvalid}"] input:not([disabled])`)?.focus()
      return
    }
    onAdd(buildSelectedItem(dish, selection, capabilities))
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-stretch justify-center md:items-center md:p-6">
      <div aria-hidden="true" onClick={onClose} className="product-backdrop absolute inset-0 bg-ink/60" />
      <form
        ref={panelRef}
        role="dialog"
        data-simple={simple}
        aria-modal="true"
        aria-labelledby={titleId}
        noValidate
        onSubmit={submit}
        className="product-sheet relative flex h-full w-full flex-col overflow-hidden bg-paper md:grid md:h-[min(46rem,92vh)] md:max-w-5xl md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:rounded-2xl md:shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          data-autofocus
          className="absolute top-3 right-3 z-10 inline-flex size-11 items-center justify-center rounded-full bg-paper/90 text-forest shadow-sm transition-colors hover:bg-paper"
        >
          <CloseIcon />
          <span className="sr-only">Close</span>
        </button>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain md:contents">
          <div className="dish-photo relative aspect-[4/3] shrink-0 bg-rule md:aspect-auto md:h-full">
            <ArtImage src={dish.imageUrl} width="1000" height="1000" loading="eager" />
          </div>

          <div className="flex flex-1 flex-col md:min-h-0">
            <div className="px-5 pt-5 sm:px-7 md:min-h-0 md:flex-1 md:overflow-y-auto md:pt-8">
              <p className="text-sm font-semibold tracking-widest text-basil uppercase md:pr-9">{dish.category}</p>
              <h2 id={titleId} className="mt-2 pr-10 font-display-tight text-3xl sm:text-4xl font-black text-ink">
                {dish.name}
              </h2>
              {dish.description && <p className="mt-2 font-display text-lg text-ink/80 italic">{dish.description}</p>}
              {!simple && !dish.variants.length && (
                <p className="mt-3 font-display text-2xl font-bold text-accent tabular-nums">
                  {formatPrice(dish.priceMinor, dish.currency)}
                </p>
              )}

              {preview.unsupported.length > 0 && (
                <p className="mt-4 rounded-lg border border-rule bg-paper-light px-4 py-3 text-sm">
                  <strong>Preview:</strong> sizes and extras can’t be ordered online yet. To order this, call{' '}
                  <a href={restaurant.phone.href} className="font-semibold text-accent underline">
                    {restaurant.phone.label}
                  </a>
                  .
                </p>
              )}

              {dish.variants.length > 0 && (
                <ChoiceGroup
                  id="variant"
                  legend="Size"
                  hint="Required · choose 1"
                  choices={dish.variants.map((variant) => ({
                    id: variant.id,
                    label: variant.name,
                    price: formatPrice(variant.priceMinor, dish.currency),
                    note: variant.available ? null : 'Sold out',
                    disabled: !variant.available,
                  }))}
                  selected={selection.variantId ? [selection.variantId] : []}
                  onToggle={(variantId) => update({ ...selection, variantId })}
                  error={errors.variant}
                />
              )}

              {dish.optionGroups.map((group) => (
                <ChoiceGroup
                  key={group.id}
                  id={String(group.id)}
                  legend={group.name}
                  hint={groupHint(group)}
                  multiple={group.maxSelect > 1}
                  limitReached={(selection.options[group.id] ?? []).length >= group.maxSelect}
                  choices={group.options.map((option) => ({
                    id: option.id,
                    label: option.name,
                    price: option.priceDeltaMinor > 0 ? `+${formatPrice(option.priceDeltaMinor, dish.currency)}` : null,
                    note: option.available ? null : 'Sold out',
                    disabled: !option.available,
                  }))}
                  selected={selection.options[group.id] ?? []}
                  onToggle={(optionId) => update(toggleOption(selection, group, optionId))}
                  error={errors[group.id]}
                />
              ))}

              {capabilities.instructions && (
                <div data-group="instructions" className="py-5">
                  <label htmlFor="product-instructions" className="font-display-tight text-2xl font-extrabold">
                    Special instructions
                  </label>
                  <textarea
                    id="product-instructions"
                    rows={3}
                    maxLength={INSTRUCTIONS_MAX_LENGTH}
                    value={selection.instructions}
                    onChange={(event) => update({ ...selection, instructions: event.target.value })}
                    className="mt-2 w-full rounded-xl border-2 border-rule bg-paper-light px-4 py-3 focus:border-forest focus:outline-none"
                  />
                  <p className="text-right text-sm text-ink/70">
                    {selection.instructions.length}/{INSTRUCTIONS_MAX_LENGTH}
                  </p>
                </div>
              )}
              <div className="h-4" />
            </div>

            <div className="sticky bottom-0 mt-auto border-t border-rule bg-paper px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-7">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-sm font-semibold tracking-widest text-basil uppercase">Total</span>
                <output aria-label="Total price" aria-live="polite" className="font-display text-2xl font-bold text-accent tabular-nums">
                  {price}
                </output>
              </div>
              {errors.quantity && <p className="mb-2 font-semibold text-accent">{errors.quantity}</p>}
              <div className="flex items-center gap-3">
                {max > 1 && (
                  <QuantityControl value={selection.quantity} max={max} onChange={(quantity) => update({ ...selection, quantity })} />
                )}
                {canOrder && duplicate ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-rule px-5 font-display text-lg font-semibold text-ink/60"
                  >
                    Already in your order
                  </button>
                ) : canOrder ? (
                  <button
                    type="submit"
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-3 rounded-xl bg-accent px-5 font-display text-lg font-semibold text-paper transition-[background-color,transform] duration-200 hover:bg-tomato active:scale-[0.98]"
                  >
                    <span>{submitLabel}</span>
                  </button>
                ) : (
                  <a
                    href={restaurant.phone.href}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-3 rounded-xl border-2 border-forest px-5 font-display text-lg font-semibold text-forest transition-colors hover:bg-forest hover:text-paper"
                  >
                    <span>{dish.available ? 'Call to order' : 'Sold out · call us'}</span>
                  </a>
                )}
              </div>
              {max === 1 && <p className="mt-2 text-center text-sm text-ink/70">One per order for this dish.</p>}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
