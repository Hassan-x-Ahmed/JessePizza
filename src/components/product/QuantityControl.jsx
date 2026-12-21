// Minus / plus quantity buttons. `itemName` keeps labels unique when several
// controls share a screen (one per cart line).
export default function QuantityControl({ value, max, onChange, itemName, size = 'md' }) {
  const of = itemName ? ` of ${itemName}` : ''
  const box = size === 'sm' ? 'size-11 text-xl' : 'size-11 text-2xl'
  const button = `inline-flex ${box} items-center justify-center rounded-full font-bold text-accent transition-colors hover:bg-accent/10 disabled:cursor-not-allowed disabled:text-ink/30 disabled:hover:bg-transparent`

  return (
    <div
      role="group"
      aria-label={`Quantity${of}`}
      className="inline-flex items-center rounded-full border-2 border-forest bg-paper-light"
    >
      <button type="button" aria-label={`Decrease quantity${of}`} disabled={value <= 1} onClick={() => onChange(value - 1)} className={button}>
        −
      </button>
      <output aria-label={`Quantity${of}`} className="w-8 text-center font-display text-xl font-bold tabular-nums">
        {value}
      </output>
      <button type="button" aria-label={`Increase quantity${of}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
        +
      </button>
    </div>
  )
}
