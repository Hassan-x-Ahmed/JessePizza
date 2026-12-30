import { useEffect, useState } from 'react'
import { getJson, sendJson } from '../../api/http.js'
import { fetchMenu } from '../../api/menu.js'
import { restaurant } from '../../config/restaurant.js'
import { demo } from '../../config/ordering.js'
import { formatPrice, toMinorUnits } from '../../utils/money.js'
import CheckerDivider from '../common/CheckerDivider.jsx'
import AdminLogin from './AdminLogin.jsx'
import AddDishForm from './AddDishForm.jsx'
import MenuManageTable from './MenuManageTable.jsx'
import OrdersList from './OrdersList.jsx'
import './admin.css'

// Nida ke dashboard aur customer menu ke liye aik hi API hai.
export default function AdminPortal({ onBack }) {
  // Token sirf React state mein hai. Refresh par dobara login karna hoga.
  const [token, setToken] = useState('')

  useEffect(() => {
    if (!token) return
    document.getElementById('admin-title')?.focus()
    const timeout = setTimeout(() => setToken(''), 30 * 60 * 1000)
    return () => {
      clearTimeout(timeout)
      sendJson('admin/logout', 'POST', {}, undefined, token).catch(() => {})
    }
  }, [token])

  if (!token) return <AdminLogin onLogin={setToken} onBack={onBack} />
  return <AdminDashboard token={token} onLogout={() => setToken('')} onBack={onBack} />
}

function AdminDashboard({ token, onLogout, onBack }) {
  const [section, setSection] = useState('Menu')
  const [dishes, setDishes] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }

    async function load() {
      try {
        const [menu, rows] = await Promise.all([fetchMenu(options), getJson('orders', { ...options, token })])
        if (controller.signal.aborted) return
        if (menu.skipped || !Array.isArray(rows)) throw new Error('Invalid data')
        setDishes(menu.dishes)
        setOrders(rows)
      } catch (err) {
        if (controller.signal.aborted) return
        if (err.status === 401) return onLogout()
        setDishes(null)
        setError(demo ? 'Could not load the preview. Restart npm run demo and refresh.' :
          'Could not load the dashboard. Check Express and MySQL, then refresh.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [reload, token, onLogout])

  function refresh() {
    setError('')
    setLoading(true)
    setReload(reload + 1)
  }

  // Har tabdeeli ke baad database se nayi list aur totals lete hain.
  async function save(method, path, data) {
    setSaving(true)
    setError('')
    try {
      await sendJson(path, method, data, undefined, token)
      refresh()
    } catch (err) {
      if (err.status === 401) return onLogout()
      const rejected = err.status === 409 || err.status === 400
      setError(rejected ? err.message : 'Could not confirm this change. Refresh to check before trying again.')
    } finally {
      setSaving(false)
    }
  }

  const revenue = orders.reduce((sum, order) => sum + toMinorUnits(order.total_amount), 0)
  const busy = loading || saving

  return (
    <div className="admin min-h-dvh bg-paper md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="bg-forest text-paper">
        <div className="sticky top-0 flex flex-wrap items-center justify-between gap-3 p-4 md:block md:p-6">
          <p className="font-script text-3xl">{restaurant.name}</p>
          <nav aria-label="Management" className="flex gap-1 md:mt-10 md:grid">
            {['Menu', 'Orders'].map((name) => (
              <button key={name} aria-pressed={section === name} onClick={() => setSection(name)}
                className="rounded-lg px-4 py-3 text-left font-bold hover:bg-white/10 aria-pressed:bg-paper aria-pressed:text-forest">
                {name}
              </button>
            ))}
          </nav>
        </div>
      </div>
      <div className="min-w-0">
        <CheckerDivider />
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 lg:p-10">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-tomato uppercase">Restaurant admin</p>
              <h1 id="admin-title" tabIndex={-1} className="mt-1 font-display-tight text-4xl font-black text-forest focus:outline-none">Dashboard</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="secondary" disabled={saving} onClick={onLogout}>Log out</button>
              <button className="secondary" disabled={busy} onClick={refresh}>Refresh</button>
              <button className="primary" disabled={saving} onClick={onBack}>Back to shop</button>
            </div>
          </header>
          <main className="mt-6 grid min-w-0 gap-5">
            {demo && (
              <p className="border-l-4 border-forest pl-3 text-sm text-forest">
                <strong>Local demo.</strong> Changes appear in the shop and reset when you restart the preview.
              </p>
            )}
            {error && <p role="alert" className="sticky top-2 z-10 rounded-xl border border-red-200 bg-red-50 p-4 text-tomato">{error}</p>}
            {loading ? <p role="status">Loading menu and orders…</p> : dishes && (
              <>
                <dl className="grid gap-3 sm:grid-cols-3">
                  <div><dt>Total dishes</dt><dd>{dishes.length}</dd></div>
                  <div><dt>Total orders</dt><dd>{orders.length}</dd></div>
                  <div className="bg-forest text-paper"><dt>Total revenue</dt><dd>{formatPrice(revenue, 'PKR')}</dd></div>
                </dl>
                {section === 'Menu' ? (
                  <>
                    <AddDishForm dishes={dishes} save={save} busy={busy} />
                    <MenuManageTable dishes={dishes} save={save} busy={busy} />
                  </>
                ) : <OrdersList orders={orders} save={save} busy={busy} />}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
