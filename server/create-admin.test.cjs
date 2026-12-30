const test = require('node:test')
const assert = require('node:assert/strict')
const setup = require('./create-admin.cjs')
const { verifyAdmin } = require('./passwords.cjs')

test('admin setup checks both passwords and protects an existing account', async () => {
  let row
  const pool = {
    async query(sql) { assert.match(sql, /^CREATE TABLE IF NOT EXISTS admins/) },
    async execute(sql, args) {
      if (sql.startsWith('SELECT')) return [row ? [row] : []]
      if (sql.startsWith('INSERT')) {
        assert.equal(args[0], 'admin')
        row = { id: 1, password_hash: args[1], salt: args[2] }
      } else {
        assert.match(sql, /^UPDATE admins/)
        assert.deepEqual(args.slice(2), [row.id, row.salt])
        row = { id: 1, password_hash: args[0], salt: args[1] }
      }
      return [{ affectedRows: 1 }]
    },
  }
  const run = (...answers) => setup(pool, async () => answers.shift())
  const first = 'first test phrase only'
  const next = 'second test phrase only'
  await run('', 'short')
  await run('', first, next)
  assert.equal(row, undefined)
  await run('', first, first)
  assert.notEqual(row.password_hash, first)
  assert.ok(await verifyAdmin(pool, 'admin', first))
  const previous = row
  await run('', 'n')
  await run('', 'y', 'incorrect', next, next)
  await run('', 'y', first, next, first)
  assert.equal(row, previous)
  await run('', 'y', first, next, next)
  assert.notEqual(row.salt, previous.salt)
  assert.ok(await verifyAdmin(pool, 'admin', next))
  assert.equal(await verifyAdmin(pool, 'admin', first), false)
})
