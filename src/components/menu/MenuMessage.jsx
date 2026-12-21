import pizzaDoodle from '../../assets/illustrations/pizza-doodle.svg'

// Shared layout for loading problems, empty menus and empty search results.
export default function MenuMessage({ title, children, role }) {
  return (
    <div role={role} className="rounded-2xl border border-rule bg-paper-light px-5 py-10 text-center">
      <img src={pizzaDoodle} alt="" className="mx-auto w-16 opacity-80" />
      <h3 className="mt-3 font-display-tight text-2xl font-extrabold sm:text-3xl">{title}</h3>
      <div className="mx-auto mt-2 max-w-prose">{children}</div>
    </div>
  )
}
