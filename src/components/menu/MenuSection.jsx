import { useEffect, useMemo, useState } from 'react'
import pizzaDoodle from '../../assets/illustrations/pizza-doodle.svg'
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

// Database-driven menu. Filter state lives in the page so homepage category
// cards can select categories. `filter.keyword` is a request such as "pizza":
// every category the database returns whose name contains it is shown.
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

  const categories = useMemo(() => [...new Set(dishes.map((dish) => dish.category))], [dishes])
  const requested = filter.keyword ? categories.filter((name) => normalize(name).includes(filter.keyword)) : []
  // null means every category ("All").
  const activeCategories = categories.includes(filter.category)
    ? [filter.category]
    : requested.length
      ? requested
      : null
  const missingRequest = status === 'ready' && filter.keyword && requested.length === 0
  const query = normalize(filter.query)

  const visible = dishes.filter(
    (dish) =>
      (!activeCategories || activeCategories.includes(dish.category)) &&
      (!query || normalize(dish.name).includes(query)),
  )
  const activeLabel = activeCategories ? activeCategories.join(', ') : 'All'

  const selectCategory = (category) =>
    onFilterChange((current) => ({ ...current, category: category === 'All' ? null : category, keyword: null }))
  const setQuery = (value) => onFilterChange((current) => ({ ...current, query: value }))
  const reset = () => onFilterChange({ category: null, keyword: null, query: '' })

  return (
    <section id="menu" aria-labelledby="menu-heading" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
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

      {status === 'ready' && (
        <div className="mt-6">
          <CategoryFilter categories={categories} active={activeCategories} onSelect={selectCategory} />
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {status === 'ready' ? `${visible.length} ${visible.length === 1 ? 'dish' : 'dishes'} shown` : ''}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {missingRequest && (
            <p className="mb-5 rounded-lg border border-rule bg-paper-light px-4 py-3">
              {filter.keyword.charAt(0).toUpperCase() + filter.keyword.slice(1)}s aren’t on the online menu yet. Showing
              all dishes.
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

          {status === 'ready' && visible.length === 0 && (
            <MenuMessage title="No dishes match">
              <p>Nothing on the menu matches your search{activeCategories ? ` in ${activeLabel}` : ''}.</p>
              <button
                type="button"
                onClick={reset}
                className="mt-4 inline-flex min-h-11 items-center rounded-md border-2 border-forest px-5 font-display text-lg font-semibold text-forest transition-colors hover:bg-forest hover:text-paper"
              >
                Reset filters
              </button>
            </MenuMessage>
          )}

          {status === 'ready' && visible.length > 0 && (
            <MenuGrid
              key={activeLabel}
              dishes={visible}
              orderedIds={orderedIds}
              onChoose={(dish) => setDialog({ dishId: dish.id })}
            />
          )}

          {status === 'ready' && skipped > 0 && (
            <p className="mt-6 text-sm text-ink/70">Some dishes couldn’t be shown because their details are incomplete.</p>
          )}
        </div>

        <div className="hidden lg:block">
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
