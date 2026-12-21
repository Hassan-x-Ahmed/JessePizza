import { ArrowIcon } from './icons.jsx'

const variants = {
  primary:
    'rounded-md bg-accent px-5 text-paper shadow-sm hover:bg-tomato focus-visible:outline-paper',
  outline: 'rounded-md border-2 border-forest px-5 text-forest hover:bg-forest hover:text-paper',
  link: 'px-1 text-paper underline decoration-2 underline-offset-[7px] hover:decoration-accent',
}

// Every action on the homepage navigates, so this renders a link styled as a button.
export default function Button({ href, variant = 'primary', arrow = false, children, className = '', ...rest }) {
  return (
    <a
      href={href}
      className={`group/button inline-flex min-h-12 items-center gap-2 font-display text-lg font-semibold transition-[color,background-color,transform,text-decoration-color] duration-200 active:scale-[0.97] ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
      {arrow && (
        <ArrowIcon className="size-5 transition-transform duration-300 group-hover/button:translate-x-1" />
      )}
    </a>
  )
}
