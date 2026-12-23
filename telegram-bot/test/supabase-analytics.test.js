/* Tests for S02 (PII minimization in analytics) & P03 (PostgREST range pagination > 1,000 rows). */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../lib/supabase.js'

function makePagedFakeClient({ athletes, snapshots }) {
  const calls = []
  return {
    calls,
    from(table) {
      let selectedCols = ''
      const query = {
        select(cols) {
          selectedCols = cols
          return query
        },
        order() {
          return query
        },
        async range(from, to) {
          calls.push({ table, cols: selectedCols, from, to })
          const src = table === 'athletes' ? athletes : snapshots
          return { data: src.slice(from, to + 1), error: null }
        },
      }
      return query
    },
  }
}

test('S02 + P03: analytics excludes phone/name PII and paginates accurately past 1,000 rows', async () => {
  const totalRows = 2350
  const nowIso = new Date().toISOString()
  const athletes = Array.from({ length: totalRows }, (_, i) => ({
    uid: `u_${String(i).padStart(5, '0')}`,
    phone: `0912${String(i).padStart(7, '0')}`,
    name: `Secret Name ${i}`,
    gym_name: i % 2 === 0 ? 'اکسیژن' : 'پارس',
    coach_name: i % 5 === 0 ? 'مربی الف' : null,
    telegram_chat_id: i < 1500 ? 10000 + i : null,
    is_admin: i < 3,
    unlinked_at: null,
  }))
  const snapshots = Array.from({ length: totalRows }, (_, i) => ({
    uid: `u_${String(i).padStart(5, '0')}`,
    updated_at: nowIso,
    membership: i < 1200 ? { tier: 'plus', isExpired: i < 100, isExpiringSoon: i >= 100 && i < 200, isUnlimited: false } : null,
  }))

  const client = makePagedFakeClient({ athletes, snapshots })
  const store = createStore({ url: 'https://test.supabase.local', serviceKey: 'test-key', createClient: () => client })
  const report = await store.analytics({ activeDays: 7 })

  // Exact counts across 3 pages (0..999, 1000..1999, 2000..2349) — zero silent 1000-row truncation!
  assert.equal(report.total, 2350)
  assert.equal(report.linked, 1500)
  assert.equal(report.unlinked, 850)
  assert.equal(report.admins, 3)
  assert.equal(report.withMembership, 1200)
  assert.equal(report.expired, 100)
  assert.equal(report.expiringSoon, 100)
  assert.equal(report.coachCount, 300) // 1500 linked / 5

  // S02: Verify NO analytics query ever selected phone or name
  const athleteQueries = client.calls.filter(c => c.table === 'athletes')
  assert.equal(athleteQueries.length, 3)
  for (const q of athleteQueries) {
    assert.equal(/\bphone\b/i.test(q.cols), false, `PII column phone leaked in select: ${q.cols}`)
    assert.equal(/\bname\b/i.test(q.cols), false, `PII column name leaked in select: ${q.cols}`)
  }
})
