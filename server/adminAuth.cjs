const { randomBytes } = require('node:crypto')

function createAdminAuth(verify) {
  const sessions = new Set()
  let failures = 0
  let resetAt = 0

  return async function authorize(method, path, body, token) {
    if (method === 'POST' && path === '/admin/login') {
      if (Date.now() >= resetAt) {
        failures = 0
        resetAt = Date.now() + 60000
      }
      if (failures >= 8) return [429, { error: 'Try again in a minute.' }]
      failures++
      if (typeof body?.username !== 'string' || typeof body.password !== 'string' ||
          !body.username || body.username.length > 64 || !body.password || body.password.length > 256 ||
          !await verify(body.username, body.password)) {
        return [401, { error: 'Incorrect username or password.' }]
      }
      failures = 0
      const key = randomBytes(32).toString('hex')
      sessions.add(key)
      setTimeout(() => sessions.delete(key), 30 * 60 * 1000).unref()
      return [200, { token: key }]
    }

    if (!sessions.has(token)) return [401, { error: 'Please sign in again.' }]
    if (method === 'POST' && path === '/admin/logout') {
      sessions.delete(token)
      return [200, { ok: true }]
    }
    return null
  }
}

module.exports = createAdminAuth
