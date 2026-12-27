import CartContents from '../cart/CartContents.jsx'

// Desktop receipt beside the menu: sticky, with a perforated bottom edge.
export default function OrderPanel({ onEdit, onCheckout }) {
  return (
    <aside aria-labelledby="order-heading" className="sticky top-[calc(10.5rem+var(--pinned-strip))] drop-shadow-[0_8px_14px_rgba(71,36,6,.07)]">
      <div className="max-h-[calc(100dvh-12rem-var(--pinned-strip))] overflow-y-auto rounded-t-xl border-x border-t border-rule bg-paper-light px-5 pb-5">
        <h2 id="order-heading" className="font-display-tight -mx-5 bg-forest px-5 py-4 text-3xl font-black text-paper italic">
          My order
        </h2>
        <CartContents onEdit={onEdit} onCheckout={onCheckout} idPrefix="panel" />
      </div>
      <div className="receipt-edge" aria-hidden="true" />
    </aside>
  )
}
