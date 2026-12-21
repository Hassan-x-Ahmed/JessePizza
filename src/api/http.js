// One place for talking to Safeer's Express API.

// Joins a configured origin with "/api" exactly once, ignoring trailing slashes.
export function apiBase(origin) {
  const trimmed = (origin || 'http://localhost:4000').trim().replace(/\/+$/, '')
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

export const API_BASE = apiBase(import.meta.env.VITE_API_URL)
export const API_ORIGIN = API_BASE.replace(/\/api$/, '')

// kind: 'network' (no response), 'http' (non-2xx) or 'malformed' (unreadable body).
export class ApiError extends Error {
  constructor(message, { kind, status = null }) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

export async function getJson(path, { signal } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}/${path.replace(/^\/+/, '')}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Could not reach the server.', { kind: 'network' })
  }

  const text = await response.text()
  let body = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      throw new ApiError('The server sent an unreadable response.', { kind: 'malformed', status: response.status })
    }
  }

  if (!response.ok) {
    const message = typeof body?.error === 'string' ? body.error : `Request failed with status ${response.status}.`
    throw new ApiError(message, { kind: 'http', status: response.status })
  }
  return body
}
