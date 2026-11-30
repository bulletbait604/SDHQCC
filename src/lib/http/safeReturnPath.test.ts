import test from 'node:test'
import assert from 'node:assert/strict'
import { safeReturnPath } from './safeReturnPath'

const origin = 'https://sdcreatorcorner.com'

test('allows same-origin relative paths', () => {
  assert.equal(safeReturnPath('/?tab=create&create=banners', origin), '/?tab=create&create=banners')
  assert.equal(safeReturnPath('/auth/kick/callback', origin), '/auth/kick/callback')
  assert.equal(safeReturnPath('/ok#section', origin), '/ok#section')
  assert.equal(safeReturnPath('  /dashboard  ', origin), '/dashboard')
})

test('rejects open redirects including backslash and protocol-relative forms', () => {
  assert.equal(safeReturnPath(null, origin), '/')
  assert.equal(safeReturnPath('', origin), '/')
  assert.equal(safeReturnPath('https://evil.com', origin), '/')
  assert.equal(safeReturnPath('//evil.com', origin), '/')
  assert.equal(safeReturnPath('///evil.com', origin), '/')
  assert.equal(safeReturnPath('/\\evil.com', origin), '/')
  assert.equal(safeReturnPath('/\\\\evil.com', origin), '/')
  assert.equal(safeReturnPath('/\\/evil.com', origin), '/')
  assert.equal(safeReturnPath('/%5Cevil.com', origin), '/')
  assert.equal(safeReturnPath('/%2F%2Fevil.com', origin), '/')
  assert.equal(safeReturnPath('/%252F%252Fevil.com', origin), '/')
  assert.equal(safeReturnPath('/foo\\bar', origin), '/')
  assert.equal(safeReturnPath('javascript:alert(1)', origin), '/')
})

test('keeps a same-origin path when the URL parser collapses extra slashes in the middle', () => {
  const path = safeReturnPath('/foo//bar', origin)
  assert.equal(path.startsWith('/'), true)
  assert.equal(path.startsWith('//'), false)
  assert.equal(new URL(path, origin).origin, origin)
})
