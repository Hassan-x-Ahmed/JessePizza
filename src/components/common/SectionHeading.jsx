import pizzaDoodle from '../../assets/illustrations/pizza-doodle.svg'

// Centred script-style section heading with green emphasis strokes and a pizza doodle.
export default function SectionHeading({ id, children }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-5">
      <svg
        viewBox="0 0 40 40"
        className="size-6 shrink-0 text-basil sm:size-11 lg:size-16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      >
        <path d="M8 8l14 9M4 22l18 1M8 36l14-8" />
      </svg>
      <h2
        id={id}
        className="font-display-tight text-section font-black whitespace-nowrap text-accent italic"
      >
        {children}
      </h2>
      <img
        src={pizzaDoodle}
        alt=""
        width="120"
        height="100"
        className="h-auto w-8 shrink-0 sm:w-20 lg:w-24"
      />
    </div>
  )
}
