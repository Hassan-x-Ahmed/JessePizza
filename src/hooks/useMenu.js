import { useCallback, useEffect, useState } from 'react'
import { fetchMenu } from '../api/menu.js'

// Loads the menu on mount and on retry. Aborts the request if the component
// unmounts or a newer attempt starts, so stale responses are ignored.
export function useMenu() {
  const [state, setState] = useState({ status: 'loading', dishes: [], skipped: 0, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchMenu({ signal: controller.signal }).then(
      ({ dishes, skipped }) =>
        setState({ status: dishes.length ? 'ready' : 'empty', dishes, skipped, error: null }),
      (error) => {
        if (error.name === 'AbortError') return
        setState({ status: 'error', dishes: [], skipped: 0, error })
      },
    )
    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState((current) => ({ ...current, status: 'loading', error: null }))
    setAttempt((count) => count + 1)
  }, [])

  // Accepts a menu fetched elsewhere (checkout re-reads it before ordering),
  // so the cards show the same prices and availability as the cart.
  const update = useCallback(
    ({ dishes, skipped }) => setState({ status: dishes.length ? 'ready' : 'empty', dishes, skipped, error: null }),
    [],
  )

  return { ...state, retry, update }
}
