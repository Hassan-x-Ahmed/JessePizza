import { useState } from 'react'
import { postJson } from '../../api/http.js'
import { restaurant } from '../../config/restaurant.js'
import { demo } from '../../config/ordering.js'
import CheckerDivider from '../common/CheckerDivider.jsx'

export default function AdminLogin({ onLogin, onBack }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { body } = await postJson('admin/login', Object.fromEntries(fields))
      if (!body?.token) throw new Error()
      onLogin(body.token)
    } catch (err) {
      setError(err.status === 401 ? 'Incorrect username or password.' :
        err.status === 429 ? 'Too many attempts. Try again in a minute.' :
          'Could not reach the sign-in service. Check the server and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin grid min-h-dvh place-items-center bg-paper px-4 py-8">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-rule bg-paper-light shadow-lg">
        <div className="bg-forest py-6 text-center font-script text-4xl text-paper">{restaurant.name}</div>
        <CheckerDivider />
        <form className="grid gap-5 p-6 sm:p-9" onSubmit={signIn}>
          <h1 id="admin-title" tabIndex={-1} className="font-display-tight text-3xl font-black text-forest focus:outline-none">Admin login</h1>
          {demo && <p className="text-sm">Offline preview only. Use admin / demo. Do not enter a real password.</p>}
          <label>Username<input name="username" autoComplete="username" autoCapitalize="none" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p role="alert" className="text-sm font-bold text-tomato">{error}</p>}
          <button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <button className="text-forest underline underline-offset-4" type="button" onClick={onBack}>Back to shop</button>
        </form>
      </div>
    </main>
  )
}
