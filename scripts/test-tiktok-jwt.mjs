// Focused real-JWT/PostgREST proof. Only a loopback disposable test API is accepted.
// Seed with supabase/tests/0107_tiktok_jwt_fixture.sql, configure PostgREST with a local
// random JWT secret, and pass its file path via TIKTOK_TEST_JWT_SECRET_FILE. No prod env loaded.
import { readFileSync } from 'node:fs'
import { createHmac } from 'node:crypto'
import assert from 'node:assert/strict'
const base = new URL(process.env.TIKTOK_TEST_API_URL ?? 'http://127.0.0.1:3047')
if (!['127.0.0.1', 'localhost', '::1'].includes(base.hostname)) throw new Error('Loopback test API required')
const secret = readFileSync(process.env.TIKTOK_TEST_JWT_SECRET_FILE, 'utf8').trim()
if (secret.length < 32) throw new Error('Test signing secret too short')
function token(subject, signingSecret = secret) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const body = encode({ alg: 'HS256', typ: 'JWT' }) + '.'
    + encode({ role: 'authenticated', sub: subject, exp: Math.floor(Date.now() / 1000) + 300 })
  return body + '.' + createHmac('sha256', signingSecret).update(body).digest('base64url')
}
const a = '00000000-0000-0000-0000-000000002107'
const b = '00000000-0000-0000-0000-000000003107'
async function request(path, jwt, body) {
  const response = await fetch(new URL(path, base), { method: body ? 'POST' : 'GET',
    headers: { ...(jwt ? { Authorization: 'Bearer ' + jwt } : {}), 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}) })
  return { status: response.status, data: await response.json() }
}
const ownerRows = await request('/content_with_state?select=id,content_id,client_id&content_id=eq.tiktok-jwt-a', token(a))
assert.equal(ownerRows.status, 200)
assert.equal(ownerRows.data.length, 1)
const item = ownerRows.data[0].id
const foreignRows = await request('/content_with_state?select=id&content_id=eq.tiktok-jwt-a', token(b))
assert.equal(foreignRows.status, 200)
assert.equal(foreignRows.data.length, 0)
const invalid = await request('/content_with_state?select=id', token(a, 'invalid-test-signature-with-at-least-32-characters'))
assert.equal(invalid.status, 401)
const foreignDecision = await request('/rpc/record_content_decision', token(b), {
  p_content_id: item, p_content_version: 1, p_decision: 'approved', p_note: null,
})
assert.ok(foreignDecision.status >= 400)
assert.notEqual(foreignDecision.data.code, 'PGRST202', 'The decision RPC must be found before testing its access guard')
const foreignWrite = await request('/rpc/upsert_portal_report_snapshot', token(b), {
  p_client_id: ownerRows.data[0].client_id, p_period_start: '2026-12-01',
  p_period_end: '2026-12-31', p_platform: 'tiktok', p_schema_version: 1,
  p_metrics: { views: { value: 12 } }, p_summary: 'Synthetic report.',
  p_collected_at: '2027-01-01T12:00:00Z', p_source_type: 'platform_ui',
  p_source_ref: 'private:jwt-test', p_source_checksum: 'a'.repeat(64),
  p_actor_key: 'thedot-admin', p_idempotency_key: 'tiktok-jwt-forbidden-report',
})
assert.equal(foreignWrite.status, 403)
assert.equal(foreignWrite.data.code, '42501', 'A full-signature request must be refused by privileges')
const ownerDecision = await request('/rpc/record_content_decision', token(a), {
  p_content_id: item, p_content_version: 1, p_decision: 'approved', p_note: null,
})
assert.equal(ownerDecision.status, 200, JSON.stringify(ownerDecision.data))
const targets = await request('/content_schedule_targets?select=destination&content_id=eq.' + item, token(a))
assert.equal(targets.status, 200)
assert.ok(targets.data.some((row) => row.destination === 'tiktok'))
const foreignTargets = await request('/content_schedule_targets?select=destination&content_id=eq.' + item, token(b))
assert.equal(foreignTargets.status, 200)
assert.equal(foreignTargets.data.length, 0)
console.log('PASS: real signed JWTs, owner read/approval, cross-tenant reads/decision/targets, invalid signature, report-writer restriction')
