const { randomBytes } = require('node:crypto')
const { hashPassword } = require('./passwords.cjs')
require('dotenv').config({ path: require('node:path').join(__dirname, '.env'), quiet: true })
const pool = require('./db.js')

async function createAdmin() {
  const username = process.argv[2] || 'admin'
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(username)) throw new Error('Invalid username')
  await pool.query(`CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    password_hash CHAR(128) NOT NULL,
    salt CHAR(32) NOT NULL
);`)
  const password = randomBytes(15).toString('base64url')
  const salt = randomBytes(16).toString('hex')
  const hash = await hashPassword(password, salt)
  await pool.execute('INSERT INTO admins (username, password_hash, salt) VALUES (?, ?, ?)',
    [username, hash.toString('hex'), salt])
  console.log('Save this login privately. The password is shown only once.')
  console.log('Username:', username)
  console.log('Password:', password)
}

createAdmin().catch(error => {
  console.error(error.code === 'ER_DUP_ENTRY' ? 'Username already exists. No password was changed.' :
    'Could not create admin. Check the username and MySQL permissions. ' + (error.code || ''))
  process.exitCode = 1
}).finally(() => pool.end())
