import { SearchIcon } from '../common/icons.jsx'

export default function MenuSearch({ value, onChange }) {
  return (
    <div className="relative w-full sm:max-w-md">
      <label htmlFor="menu-search" className="sr-only">
        Search menu
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-6 -translate-y-1/2 text-forest" />
      <input
        id="menu-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search dishes or ingredients"
        autoComplete="off"
        className="min-h-12 w-full rounded-full border-2 border-forest bg-paper-light py-2 pr-4 pl-13 font-sans text-base text-ink placeholder:text-ink/55 focus:border-accent focus:outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-basil"
      />
    </div>
  )
}
