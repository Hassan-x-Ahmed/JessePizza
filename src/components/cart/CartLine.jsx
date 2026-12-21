import { lineDetails } from '../../utils/cart.js'
import { formatPrice } from '../../utils/money.js'
import QuantityControl from '../product/QuantityControl.jsx'

const textButton =
  'inline-flex min-h-11 items-center px-1 font-display font-semibold text-forest underline underline-offset-4 hover:text-accent'

// One receipt line: name, choices, quantity (only when more than one is
// allowed), line price, and Edit / Remove.
export default function CartLine({ line, onQuantity, onRemove, onEdit }) {
  const unavailable = line.status !== 'ok'
  const details = lineDetails(line)
  const editable = !unavailable && onEdit && (line.variant || line.options.length > 0 || line.maxQuantity > 1)

  return (
    <li className="py-4 first:pt-0">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className={`min-w-0 font-display-tight text-xl font-extrabold ${unavailable ? 'text-ink/60 line-through' : ''}`}>
          {line.name}
        </h3>
        {!unavailable && (
          <p className="shrink-0 font-display text-lg font-bold whitespace-nowrap text-accent tabular-nums">
            {formatPrice(line.unitPriceMinor * line.quantity, line.currency)}
          </p>
        )}
      </div>
      {details && <p className="font-display text-ink/80 italic">{details}</p>}

      {unavailable && (
        <p className="mt-1 text-sm font-semibold text-accent">No longer available. Remove it to continue.</p>
      )}
      {!unavailable && line.previousUnitPriceMinor != null && (
        <p className="mt-1 text-sm font-semibold text-basil">
          Price updated (was {formatPrice(line.previousUnitPriceMinor, line.currency)} each).
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {!unavailable && line.maxQuantity > 1 && (
          <QuantityControl
            value={line.quantity}
            max={line.maxQuantity}
            onChange={(quantity) => onQuantity(line.id, quantity)}
            itemName={line.name}
            size="sm"
          />
        )}
        {editable && (
          <button type="button" onClick={() => onEdit(line)} className={textButton} aria-label={`Edit ${line.name}`}>
            Edit
          </button>
        )}
        <button type="button" onClick={() => onRemove(line.id)} className={textButton} aria-label={`Remove ${line.name}`}>
          Remove
        </button>
      </div>
    </li>
  )
}
