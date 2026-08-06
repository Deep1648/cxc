'use strict'

const assert = require('node:assert/strict')
const test = require('node:test')
const { createAuthHandler } = require('../../cloudfunctions/auth/handler')
const { createFamilyHandler } = require('../../cloudfunctions/family/handler')
const { hash, stableValue } = require('../../cloudfunctions/family/repository')

const silentLogger = { error() {} }

test('auth.login only trusts the server identity', async () => {
  let receivedOpenid = ''
  const handler = createAuthHandler({
    async login(openid) {
      receivedOpenid = openid
      return { onboardingRequired: true }
    },
  }, silentLogger)

  const result = await handler(
    { action: 'auth.login', payload: { openid: 'forged-openid' }, requestId: 'req_auth_001' },
    { openid: 'trusted-openid' },
  )

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'VALIDATION_ERROR')
  assert.equal(receivedOpenid, '')

  const success = await handler({ action: 'auth.login', payload: {}, requestId: 'req_auth_002' }, { openid: 'trusted-openid' })
  assert.equal(success.ok, true)
  assert.equal(receivedOpenid, 'trusted-openid')
})

test('auth handler rejects missing identity and invalid profile fields', async () => {
  const handler = createAuthHandler({ login() {}, updateProfile() {} }, silentLogger)
  const unauthenticated = await handler({ action: 'auth.login' }, {})
  assert.equal(unauthenticated.error.code, 'UNAUTHENTICATED')

  const invalid = await handler(
    { action: 'auth.updateProfile', payload: { displayName: '', openid: 'forged' } },
    { openid: 'trusted' },
  )
  assert.equal(invalid.error.code, 'VALIDATION_ERROR')
})

test('family.create requires requestId and passes normalized input', async () => {
  const calls = []
  const handler = createFamilyHandler({
    async create(openid, input, requestId) {
      calls.push({ openid, input, requestId })
      return { family: { id: 'family-1', name: input.name } }
    },
  }, silentLogger)

  const missingRequestId = await handler(
    { action: 'family.create', payload: { name: '林家饭桌', displayName: '小满' } },
    { openid: 'trusted' },
  )
  assert.equal(missingRequestId.error.code, 'VALIDATION_ERROR')

  const success = await handler(
    {
      action: 'family.create',
      requestId: 'req_family_001',
      payload: { name: '  林家饭桌  ', displayName: '  小满 ', timezone: 'Asia/Shanghai' },
    },
    { openid: 'trusted' },
  )
  assert.equal(success.ok, true)
  assert.deepEqual(calls[0], {
    openid: 'trusted',
    input: { name: '林家饭桌', displayName: '小满', timezone: 'Asia/Shanghai' },
    requestId: 'req_family_001',
  })
})

test('family.current maps repository errors to stable responses', async () => {
  const handler = createFamilyHandler({
    async current() {
      throw Object.assign(new Error('你还没有创建或加入家庭'), { code: 'FAMILY_REQUIRED' })
    },
  }, silentLogger)
  const result = await handler({ action: 'family.current', payload: {} }, { openid: 'trusted' })
  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'FAMILY_REQUIRED')
  assert.equal(result.error.message, '你还没有创建或加入家庭')
})

test('idempotency request hash is stable across object key order', () => {
  const first = hash(JSON.stringify(stableValue({ name: '林家', timezone: 'Asia/Shanghai' })))
  const second = hash(JSON.stringify(stableValue({ timezone: 'Asia/Shanghai', name: '林家' })))
  assert.equal(first, second)
})
