import { useEffect, useMemo, useRef, useState } from 'react'
import pizzaDoodle from '../../assets/illustrations/pizza-doodle.svg'
import { demo } from '../../config/ordering.js'
import { restaurant } from '../../config/restaurant.js'
import { useCart } from '../../hooks/useCart.js'
import { useMenu } from '../../hooks/useMenu.js'
import { selectionFromItem } from '../../utils/customize.js'
import MobileCart from '../cart/MobileCart.jsx'
import CheckoutDialog from '../checkout/CheckoutDialog.jsx'
import Button from '../common/Button.jsx'
import { ScribbleUnderline } from '../common/icons.jsx'
import CategoryFilter from './CategoryFilter.jsx'
import DishCardSkeleton from './DishCardSkeleton.jsx'
import MenuGrid from './MenuGrid.jsx'
import MenuMessage from './MenuMessage.jsx'
import MenuSearch from './MenuSearch.jsx'
import ProductModal from '../product/ProductModal.jsx'
import OrderPanel from './OrderPanel.jsx'

const errorText = {
  network: 'We couldn’t reach the menu. Check your connection and try again.',
  malformed: 'The menu came back in an unexpected format.',
  http: 'The menu is temporarily unavailable.',
}

const normalize = (text) => text.toLowerCase().trim()

// Keep one cart and dialog across all menu sections.
export default function MenuSection({ filter, onFilterChange }) {
  const { status, dishes, skipped, error, retry, update } = useMenu()
  const cart = useCart()
  const { sync } = cart

  // Re-check the order whenever fresh menu data arrives (prices, sold out).
  useEffect(() => {
    if (status === 'ready') sync(dishes)
  }, [status, dishes, sync])

  // Product dialog: { dishId } to add a dish, or { dishId, line } to edit a cart line.
  const [dialog, setDialog] = useState(null)
  const dialogDish = dialog && dishes.find((dish) => dish.id === dialog.dishId)
  const editLine = (line) => setDialog({ dishId: line.dishId, line })
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const openCheckout = () => setCheckoutOpen(true)
  // After an order, close checkout and put the visitor back at the menu.
  function backToMenu() {
    setCheckoutOpen(false)
    setTimeout(() => {
      document.getElementById('menu')?.scrollIntoView?.()
      document.getElementById('menu-heading')?.focus()
    })
  }
  const orderedIds = useMemo(
    () => new Set(cart.lines.filter((line) => line.status === 'ok').map((line) => line.dishId)),
    [cart.lines],
  )

  const query = normalize(filter.query)
  const groups = useMemo(() => {
    const sections = new Map()
    for (const dish of dishes) {
      const searchable = normalize([dish.name, dish.category, dish.description].join(' '))
      if (!searchable.includes(query)) continue
      if (!sections.has(dish.category)) sections.set(dish.category, [])
      sections.get(dish.category).push(dish)
    }
    return Array.from(sections, ([name, items]) => ({ name, items }))
  }, [dishes, query])
  const visibleCount = groups.reduce((count, group) => count + group.items.length, 0)
  const headings = useRef(new Map())
  const [current, setCurrent] = useState(null)
  const target = filter.keyword && groups.find(({ name }) =>
    normalize(name).includes(filter.keyword) ||
    (filter.keyword === 'pizza' && ['spicy & bbq', 'gourmet & specialty'].includes(normalize(name))),
  )?.name
  const missingRequest = status === 'ready' && filter.keyword && !target

  function jump(name) {
    const heading = name ? headings.current.get(name) : document.getElementById('menu-heading')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView?.({ block: 'start' })
  }

  useEffect(() => {
    if (!target) return
    const timer = setTimeout(() => jump(target), 0)
    return () => clearTimeout(timer)
  }, [target, filter])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !groups.length || status !== 'ready') return
    const observer = new IntersectionObserver(() => {
      let active = null
      for (const { name } of groups) {
        const el = headings.current.get(name)
        if (el && el.getBoundingClientRect().top <= 166) active = name
      }
      setCurrent(active)
    }, { rootMargin: '-166px 0px 0px 0px', threshold: [0, 1] })
    for (const el of headings.current.values()) observer.observe(el)
    return () => observer.disconnect()
  }, [groups, status])

  const selectCategory = (category) => {
    onFilterChange((prev) => ({ ...prev, keyword: null }))
    setCurrent(category)
    jump(category)
  }
  const setQuery = (value) => {
    setCurrent(null)
    onFilterChange({ category: null, keyword: null, query: value })
  }
  const reset = () => setQuery('')

  return (
    <section id="menu" aria-labelledby="menu-heading" tabIndex={-1} className="mx-auto mt-12 max-w-7xl border-t border-rule px-4 pt-8 focus:outline-none sm:px-10 sm:pt-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3 sm:gap-5">
          <div>
            <h2 id="menu-heading" tabIndex={-1} className="focus:outline-none font-display-tight text-section font-black text-accent italic">
              Our menu
            </h2>
            <ScribbleUnderline className="-mt-1 h-3 w-4/5 text-forest sm:h-4" />
          </div>
          <img src={pizzaDoodle} alt="" width="120" height="100" className="h-auto w-12 sm:w-24" />
        </div>
        {status === 'ready' && <MenuSearch value={filter.query} onChange={setQuery} />}
      </div>

      {demo && (
        <p className="mt-4 text-sm font-medium text-ink/75">
          <strong>Sample menu</strong> · Prices in Pakistani rupees. Checkout runs locally and sends no orders.
        </p>
      )}

      {status === 'ready' && (
        <div className="sticky top-[4.1875rem] z-10 mt-6 border-b border-rule bg-paper pt-2 lg:top-[4.6875rem]">
          <CategoryFilter categories={groups.map((group) => group.name)} active={current} onSelect={selectCategory} />
        </div>
      )}

      <p aria-live="polite" className={query ? "mt-4 text-sm font-bold text-basil" : "sr-only"}>
        {status === 'ready' ? `${visibleCount} ${visibleCount === 1 ? 'dish' : 'dishes'} shown` : ''}
      </p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div>
          {missingRequest && (
            <p className="mb-5 rounded-lg border border-rule bg-paper-light px-4 py-3">
              {filter.keyword.charAt(0).toUpperCase() + filter.keyword.slice(1)}s aren’t on the online menu yet. Showing
              all dishes. <a className="font-bold text-accent underline" href={restaurant.links.menu}>Check the restaurant’s full menu</a>
            </p>
          )}

          {status === 'loading' && (
            <div role="status">
              <p className="mb-5 flex items-center gap-3 font-display text-lg">
                <span className="size-5 animate-spin rounded-full border-3 border-rule border-t-accent" aria-hidden="true" />
                Loading the menu…
              </p>
              <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10">
                {[0, 1, 2, 3].map((key) => (
                  <DishCardSkeleton key={key} />
                ))}
              </div>
            </div>
          )}

          {status === 'error' && (
            <MenuMessage role="alert" title="We couldn’t load the menu">
              <p>{errorText[error?.kind] ?? errorText.http}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={retry}
                  className="inline-flex min-h-12 items-center rounded-md bg-accent px-6 font-display text-lg font-semibold text-paper transition-[background-color,transform] duration-200 hover:bg-tomato active:scale-[0.97]"
                >
                  Try again
                </button>
                <Button href={restaurant.phone.href} variant="outline">
                  Call {restaurant.phone.label}
                </Button>
              </div>
            </MenuMessage>
          )}

          {status === 'empty' && (
            <MenuMessage title="The menu is empty right now">
              <p>
                No dishes are listed yet. Call{' '}
                <a href={restaurant.phone.href} className="font-semibold text-accent underline">
                  {restaurant.phone.label}
                </a>{' '}
                to order.
              </p>
            </MenuMessage>
          )}

          {status === 'ready' && visibleCount === 0 && (
            <MenuMessage title="No dishes match">
              <p>Nothing on the menu matches your search.</p>
              <button
                type="button"
                onClick={reset}
                className="mt-4 inline-flex min-h-11 items-center rounded-md border-2 border-forest px-5 font-display text-lg font-semibold text-forest transition-colors hover:bg-forest hover:text-paper"
              >
                Reset filters
              </button>
            </MenuMessage>
          )}

          {status === 'ready' && visibleCount > 0 && (
            <div className="space-y-12">
              {groups.map(({ name, items }) => (
                <section key={name} aria-label={name}>
                  <h3
                    ref={(node) => {
                      if (node) headings.current.set(name, node)
                      else headings.current.delete(name)
                    }}
                    tabIndex={-1}
                    className="mb-5 flex scroll-mt-[5.25rem] items-center gap-4 font-display-tight text-3xl font-black text-forest italic after:h-px after:flex-1 after:bg-forest/40 sm:text-4xl"
                  >
                    {name}
                  </h3>
                  <MenuGrid dishes={items} orderedIds={orderedIds} onChoose={(dish) => setDialog({ dishId: dish.id })} />
                </section>
              ))}
            </div>
          )}

          {status === 'ready' && skipped > 0 && (
            <p className="mt-6 text-sm text-ink/70">Some dishes couldn’t be shown because their details are incomplete.</p>
          )}
        </div>

        <div className="hidden min-w-0 lg:block">
          <OrderPanel onEdit={editLine} onCheckout={openCheckout} />
        </div>
      </div>
      <MobileCart onEdit={editLine} onCheckout={openCheckout} />
      {checkoutOpen && <CheckoutDialog onClose={() => setCheckoutOpen(false)} onBackToMenu={backToMenu} onMenu={update} />}
      {dialogDish && (
        <ProductModal
          key={dialog.line ? `line-${dialog.line.id}` : `dish-${dialogDish.id}`}
          dish={dialogDish}
          onClose={() => setDialog(null)}
          initial={dialog.line && selectionFromItem(dialog.line)}
          submitLabel={dialog.line ? 'Update order' : 'Add to order'}
          isInOrder={cart.hasKey}
          capabilities={cart.capabilities}
          onAdd={(item) =>
            dialog.line ? cart.replace(dialog.line.id, dialogDish, item) : cart.add(dialogDish, item)
          }
        />
      )}
    </section>
  )
}
