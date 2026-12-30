const { scrypt, timingSafeEqual } = require('node:crypto')
const derive = require('node:util').promisify(scrypt)

function hashPassword(password, salt) {
  return derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
}

async function verifyAdmin(pool, username, password) {
  const [rows] = await pool.execute(
    'SELECT salt, password_hash FROM admins WHERE username = ? LIMIT 1', [username]
  )
  const admin = rows[0]
  // Password database mein save nahi hota. Sirf hash compare karte hain.
  const actual = await hashPassword(password, admin?.salt || '0'.repeat(32))
  return Boolean(admin && timingSafeEqual(actual, Buffer.from(admin.password_hash, 'hex')))
}

module.exports = { hashPassword, verifyAdmin }
