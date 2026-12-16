import assert from 'node:assert/strict'
import test from 'node:test'
import { bridge } from '../dist/index.js'

process.env.BRIDGE_API_KEY = 'sk-test-client-test'

function captureHeaders(t) {
  const calls = []
  const realFetch = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init })
    return new Response('{}', { headers: { 'content-type': 'application/json' } })
  }
  t.after(() => {
    globalThis.fetch = realFetch
  })
  return calls
}

test('POST sends an Idempotency-Key', async (t) => {
  const calls = captureHeaders(t)
  await bridge.post('/transfers', { amount: '1' })
  assert.equal(calls[0].init.method, 'POST')
  assert.match(calls[0].init.headers['Idempotency-Key'], /^[0-9a-f-]{36}$/)
})

test('POST with skipIdempotency sends no Idempotency-Key', async (t) => {
  const calls = captureHeaders(t)
  await bridge.post('/plaid_exchange_public_token/x', {}, { skipIdempotency: true })
  assert.equal('Idempotency-Key' in calls[0].init.headers, false)
})

test('PUT sends no Idempotency-Key', async (t) => {
  const calls = captureHeaders(t)
  await bridge.put('/customers/c/liquidation_addresses/la', { return_address: 'addr' })
  assert.equal(calls[0].init.method, 'PUT')
  assert.equal('Idempotency-Key' in calls[0].init.headers, false)
})
