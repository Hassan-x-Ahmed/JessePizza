// Category chips built from the categories present in the data.
// `active` is a list of selected categories, or null for All.
export default function CategoryFilter({ categories, active, onSelect }) {
  return (
    <div role="group" aria-label="Filter by category" className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap sm:gap-3">
        {['All', ...categories].map((category) => {
          const isActive = category === 'All' ? !active : Boolean(active?.includes(category))
          return (
            <li key={category}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(category)}
                className={`min-h-11 whitespace-nowrap rounded-full border-2 px-5 font-display text-lg font-bold transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97] ${
                  isActive
                    ? 'border-accent bg-accent text-paper shadow-sm'
                    : 'border-forest text-forest hover:border-accent hover:text-accent'
                }`}
              >
                {category}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
