// One reusable group of choices: radio buttons when one may be picked,
// checkboxes when several may. Used for sizes and every option group.
export default function ChoiceGroup({ id, legend, hint, multiple, choices, selected, onToggle, error, limitReached }) {
  const errorId = `${id}-error`

  return (
    <fieldset
      data-group={id}
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
      className="border-b border-rule py-5 last:border-b-0"
    >
      <legend className="float-left flex w-full flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-display-tight text-2xl font-extrabold">{legend}</span>
        <span className="text-sm font-semibold text-basil">{hint}</span>
      </legend>
      {error && (
        <p id={errorId} className="clear-both pt-2 font-semibold text-accent">
          {error}
        </p>
      )}

      <div className="clear-both grid gap-2 pt-3 sm:grid-cols-2">
        {choices.map((choice) => {
          const checked = selected.includes(choice.id)
          const disabled = choice.disabled || (multiple && limitReached && !checked)
          return (
            <label
              key={choice.id}
              className={`relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 transition-[border-color,background-color] duration-200 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-basil ${
                checked ? 'border-accent bg-accent/5' : 'border-rule bg-paper-light hover:border-forest/50'
              } ${disabled ? 'cursor-not-allowed opacity-55' : ''}`}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={id}
                value={choice.id}
                checked={checked}
                disabled={disabled}
                onChange={() => onToggle(choice.id)}
                className="size-5 shrink-0 accent-accent"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold">{choice.label}</span>
                {choice.note && <span className="block text-sm text-ink/70">{choice.note}</span>}
              </span>
              {choice.price && <span className="font-display font-bold text-accent tabular-nums">{choice.price}</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
