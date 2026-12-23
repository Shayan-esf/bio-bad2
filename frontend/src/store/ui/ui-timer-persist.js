// Persistence and reload-restoration helpers for rest & timed-work countdowns in useUI.
import { MOBILE } from '@app/lib/mobile.js'
import { holdRestAlert } from '@domains/workout/lib/rest-alert.js'
import { useStore } from '../core/useStore.js'
import { bookRestEnd, resetPageHiddenAt } from './ui-rest-alerts.js'

export const REST_KEY = 'gym_rest'
export const WORK_KEY = 'gym_work'
export const MAX_WORK_OVERTIME_SEC = 15 * 60

const restStore = () => {
  try { return typeof localStorage === 'undefined' ? null : localStorage } catch { return null }
}

// The set a hold belongs to, while it still is that one: the same exercise at that place in the
// running workout, not ticked off yet.
export const ownerSet = o => {
  const e = useStore.getState().S?.active?.entries?.[o?.idx]
  const st = e && e.id === o.id ? e.sets?.[o.i] : null
  return st && !st.done ? st : null
}

// A restored hold that ends before the workout screen is back to bind its handler: the time still
// goes to its set, and a hold that ran out (or got its Done) ticks the set off.
export const ownerDone = wk => !wk?.owner ? null : (elapsed, { abandoned = false } = {}) => {
  if (!ownerSet(wk.owner)) return
  const { idx, i } = wk.owner
  useStore.getState().update(s => {
    const st = s.active.entries[idx].sets[i]
    st.sec = elapsed
    if (abandoned) { if (st.planSec == null) st.planSec = wk.total; return }
    delete st.planSec
    if (st.sides) return
    st.done = true
    st.at = Date.now()
  }, true)
}

export const saveRest = tm => {
  const ss = restStore()
  if (!ss) return
  try {
    if (!tm || tm.ready) ss.removeItem(REST_KEY)
    else {
      ss.setItem(REST_KEY, JSON.stringify({
        endsAt: tm.endsAt,
        total: tm.total,
        forIdx: tm.forIdx ?? null,
        forSet: tm.forSet ?? null,
        kind: tm.kind || null,
        paused: !!tm.paused,
        left: tm.left,
      }))
    }
  } catch { /* the rest just does not outlive a reload */ }
}

export const saveWork = wk => {
  const ls = restStore()
  if (!ls) return
  try {
    if (!wk?.owner) ls.removeItem(WORK_KEY)
    else {
      ls.setItem(WORK_KEY, JSON.stringify({
        endsAt: wk.endsAt,
        total: wk.total,
        label: wk.label || '',
        overtime: !!wk.overtime,
        alerted: !!wk.alerted,
        owner: wk.owner,
      }))
    }
  } catch { /* the hold just does not outlive a reload */ }
}

export function createTimerRestorers({ useUI, runRest, runWork }) {
  function restoreRest(now = Date.now()) {
    const ss = restStore()
    let saved = null
    try { saved = JSON.parse(ss?.getItem(REST_KEY) || 'null') } catch { saved = null }
    if (!saved || useUI.getState().timer) return false
    const total = Math.round(Number(saved.total))
    const ok = useStore.getState().S?.active && total > 0 && (saved.paused ? saved.left > 0 : saved.endsAt > now)
    if (!ok) {
      try { ss.removeItem(REST_KEY) } catch { /* nothing to drop */ }
      return false
    }
    const base = {
      total,
      forIdx: saved.forIdx ?? undefined,
      ...(saved.forSet != null ? { forSet: saved.forSet } : {}),
      ...(saved.kind === 'switch' ? { kind: 'switch' } : {}),
    }
    if (saved.paused) {
      useUI.setState({ timer: { ...base, left: Math.round(saved.left), endsAt: saved.endsAt, paused: true } })
      if (MOBILE) holdRestAlert(Math.round(saved.left), total)
      return true
    }
    resetPageHiddenAt(now)
    useUI.setState({ timer: { ...base, left: Math.max(1, Math.round((saved.endsAt - now) / 1000)), endsAt: saved.endsAt } })
    if (MOBILE) bookRestEnd(saved.endsAt, total, base.kind, () => useUI.getState().timer)
    runRest(useUI.setState, useUI.getState)
    return true
  }

  function restoreWork(now = Date.now()) {
    const ls = restStore()
    let saved = null
    try { saved = JSON.parse(ls?.getItem(WORK_KEY) || 'null') } catch { saved = null }
    if (!saved || useUI.getState().work) return false
    const total = Math.round(Number(saved.total))
    const drop = () => { try { ls.removeItem(WORK_KEY) } catch { /* nothing to drop */ } return false }
    if (!(total > 0) || !(saved.endsAt > 0) || !ownerSet(saved.owner)) return drop()
    const wk = {
      left: total,
      total,
      endsAt: saved.endsAt,
      label: saved.label || '',
      overtime: !!saved.overtime,
      ...(saved.alerted ? { alerted: true } : {}),
      owner: saved.owner,
    }
    const left = Math.round((saved.endsAt - now) / 1000)
    if (left <= 0 && !(wk.overtime && left > -MAX_WORK_OVERTIME_SEC)) {
      drop()
      ownerDone(wk)(total)
      return true
    }
    resetPageHiddenAt(now)
    useUI.setState({ work: { ...wk, left, ...(left <= 0 ? { alerted: true } : {}) } })
    runWork(useUI.setState, useUI.getState)
    return true
  }

  return { restoreRest, restoreWork }
}
