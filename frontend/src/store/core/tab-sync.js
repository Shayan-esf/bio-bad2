// Cross-tab localStorage read/merge helpers extracted from useStore.js.
import { inUnitOf, mergeStates } from '@domains/sync/lib/sync-merge.js'
import { clone, DEF, KEY, WID_KEY, WID_OWNER_KEY } from './state.js'

export const sameCopy = (a, b) => JSON.stringify({ ...a, _ts: 0 }) === JSON.stringify({ ...b, _ts: 0 })

export const readWid = () => { try { return localStorage.getItem(WID_KEY) } catch { return null } }
export const readOwner = () => { try { return localStorage.getItem('gym_owner') } catch { return null } }
export const readWidOwner = () => { try { return localStorage.getItem(WID_OWNER_KEY) } catch { return null } }

export const readSaved = () => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? Object.assign(clone(DEF), JSON.parse(raw)) : null
  } catch { return null }
}

export const carryActive = (from, to) => {
  const a = from?.active || null
  const fu = from?.unit || 'kg', tu = to?.unit || 'kg'
  return !a || fu === tu ? a : inUnitOf({ unit: fu, active: a }, to).active
}

export const joinTabs = (mine, theirs, touched) => {
  const merged = Object.assign(clone(DEF), mergeStates(mine, theirs))
  merged.active = touched ? carryActive(mine, merged) : carryActive(theirs, merged)
  return merged
}
