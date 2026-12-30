const { randomBytes } = require('node:crypto')
const { createInterface } = require('node:readline/promises')
const { Writable } = require('node:stream')
const { hashPassword, verifyAdmin } = require('./passwords.cjs')

async function setup(pool, ask, suppliedName) {
  const username = suppliedName || (await ask('Username [admin]: ')).trim() || 'admin'
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(username)) return 'Use letters, numbers, underscores or hyphens for the username.'

  await pool.query(`CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    password_hash CHAR(128) NOT NULL,
    salt CHAR(32) NOT NULL
);`)
  const [rows] = await pool.execute('SELECT id, salt FROM admins WHERE username = ?', [username])
  const existing = rows[0]
  if (existing) {
    const answer = await ask('Account exists. Change its password? [y/N] ')
    if (answer.trim().toLowerCase() !== 'y') return 'No changes made.'
    const current = await ask('Current password: ', true)
    if (!await verifyAdmin(pool, username, current)) return 'Incorrect current password. No changes made.'
  }

  const password = await ask('New password (15-256 characters, spaces allowed): ', true)
  if (password.trim().length < 15 || password.length > 256) return 'Use 15-256 characters. Try a phrase with several words.'
  if (password !== await ask('Confirm password: ', true)) return 'Passwords do not match. No changes made.'

  const salt = randomBytes(16).toString('hex')
  const hash = (await hashPassword(password, salt)).toString('hex')
  if (existing) {
    const [result] = await pool.execute(
      'UPDATE admins SET password_hash = ?, salt = ? WHERE id = ? AND salt = ?',
      [hash, salt, existing.id, existing.salt])
    return result.affectedRows ? 'Password updated. Restart Express to end any old sessions.' : 'Account changed. Try again.'
  }
  await pool.execute('INSERT INTO admins (username, password_hash, salt) VALUES (?, ?, ?)', [username, hash, salt])
  return 'Admin account created for ' + username + '.'
}

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Interactive terminal required')
  require('dotenv').config({ path: require('node:path').join(__dirname, '.env'), quiet: true })
  const pool = require('./db.js')
  // Password terminal par na dikhayen aur history mein bhi na rakhein.
  let hidden = false
  const output = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk)
      done()
    },
  })
  const rl = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 })
  const cancel = new AbortController()
  rl.on('SIGINT', () => cancel.abort())
  rl.on('close', () => cancel.abort())
  async function ask(label, secret = false) {
    hidden = secret
    process.stdout.write(label)
    const line = await rl.question('', { signal: cancel.signal })
    if (secret) process.stdout.write('\n')
    return line
  }
  try {
    console.log(await setup(pool, ask, process.argv[2]))
  } finally {
    rl.close()
    await pool.end()
  }
}

module.exports = setup
if (require.main === module) main().catch(error => {
  if (error.name === 'AbortError') console.error('\nCancelled.')
  else if (error.code === 'ER_DUP_ENTRY') console.error('Username already exists.')
  else console.error('Check your terminal, server/.env and MySQL permissions.', error.code || '')
  process.exitCode = 1
})
