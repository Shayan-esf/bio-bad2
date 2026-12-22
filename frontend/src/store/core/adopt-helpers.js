// Pure helpers for splitting a local workout copy around the snapshot taken when sign-in began.
import { entryKey, resetIdsOf } from '@domains/sync/lib/sync-merge.js'

export const ADOPT_FIELDS = ['workouts', 'bodyweight', 'customEx']

export function splitByPre(S, pre) {
  const before = { ...S }
  const later = { _ts: S._ts, unit: S.unit, ...(S.unitSet ? { unitSet: S.unitSet } : {}) }
  let any = false
  for (const f of ADOPT_FIELDS) {
    const had = new Set(Array.isArray(pre?.[f]) ? pre[f] : [])
    const xs = Array.isArray(S[f]) ? S[f].filter(x => x != null) : []
    before[f] = xs.filter(x => had.has(entryKey(f, x)))
    later[f] = xs.filter(x => !had.has(entryKey(f, x)))
    if (later[f].length) any = true
  }
  if (!any) return { before, later: null }
  const used = new Set(later.workouts.flatMap(w => (Array.isArray(w?.entries) ? w.entries : []).map(e => e?.id)))
  later.customEx = [...later.customEx, ...before.customEx.filter(c => used.has(c.id))]
  return { before, later }
}

export function preOf(S) {
  const ids = resetIdsOf(S)
  return Object.fromEntries(ADOPT_FIELDS.map(f => [f, ids[f] || []]))
}
