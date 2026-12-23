import CartContents from '../cart/CartContents.jsx'
import { ScribbleUnderline } from '../common/icons.jsx'

// Desktop receipt beside the menu: sticky, with a perforated bottom edge.
export default function OrderPanel({ onEdit, onCheckout }) {
  return (
    <aside aria-labelledby="order-heading" className="sticky top-40">
      <div className="max-h-[calc(100dvh-12rem)] overflow-y-auto rounded-t-xl border-x border-t border-rule bg-paper-light px-6 pt-6 pb-5 shadow-sm">
        <h2 id="order-heading" className="font-display-tight text-4xl font-black text-forest italic">
          My order
        </h2>
        <ScribbleUnderline className="mt-1 h-3 w-40 text-forest" />
        <ScribbleUnderline className="-mt-1 ml-4 h-3 w-32 text-forest" />
        <CartContents onEdit={onEdit} onCheckout={onCheckout} idPrefix="panel" />
      </div>
      <div className="receipt-edge" aria-hidden="true" />
    </aside>
  )
}
