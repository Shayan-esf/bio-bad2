// Persistence, boot completion and revision polling helpers extracted from useStore.js.
import { api } from '@shared/api/api.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { registerCustom, healCustomEx } from '@domains/exercises/lib/exercises.js'
import { MOBILE, onAppActive } from '@app/lib/mobile.js'
import { readOwner } from './tab-sync.js'
import { storedOwed } from './sync-marks.js'
import { isNetworkError, refused } from './sync-status.js'
import {
  KEY, SYNC_KEY, WID_KEY, WID_OWNER_KEY,
  CHECK_MIN_MS, POLL_MS, POLL_RETRY_MS, hasData,
} from './state.js'

export function createPersistAndPollHelpers({
  set, get,
  meta, metaOf,
  getHandedOver, takeSaved, keepAside, staleUid,
  getPushTm, setPushTm, clearPushTm,
  getPushPending, setPushPending,
  getToldNoRoom, setToldNoRoom,
  getSeenOwner, setSeenOwner, setSeenWid,
  getLastCheck, setLastCheck,
  getPollTm, setPollTm,
  getRetryAttempt, setRetryAttempt,
  getAdoptHold, getAdopting, getPulling,
  adoptOwed, joinSaved, saveMarker, lagged, writeLanded, writeRefused,
  saveOwed, nativePersist, owes, confirmed, failed,
}) {
  const refuseStale = S => {
    if (!getHandedOver()) return false
    takeSaved()
    clearPushTm()
    if (hasData(S)) keepAside(S, t('This device, before signing in'), staleUid).catch(() => {})
    return true
  }

  const persist = (S, push = true, stamp = true) => {
    if (get()?.presenterMode) {
      S.customEx = healCustomEx(S.customEx)
      registerCustom(S.customEx || [])
      set({ S })
      return
    }
    if (refuseStale(S)) return
    const { base, owed } = metaOf()
    const joined = joinSaved(S, get()?.S)
    if (joined) S = joined
    if (stamp || joined) S._ts = Math.max(Date.now(), (base?.ts || 0) + 1, Number(S._ts) || 0)
    S.customEx = healCustomEx(S.customEx)
    const coachExs = Array.isArray(S?.trainer?.bank)
      ? S.trainer.bank.filter(item => item?.kind === 'exercise' && item?.payload?.id).map(item => item.payload)
      : []
    const assignedCoachExs = Array.isArray(S?.coachExercises) ? S.coachExercises : []
    registerCustom([...(S.customEx || []), ...coachExs, ...assignedCoachExs])

    let saved = true
    try {
      saveMarker(base)
      localStorage.setItem(KEY, JSON.stringify(S))
      localStorage.setItem(WID_OWNER_KEY, getSeenOwner() || '')
      const wid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
      localStorage.setItem(WID_KEY, wid)
      setSeenWid(wid)
      setSeenOwner(readOwner())
      setToldNoRoom(false)
      if (lagged()) writeLanded(base)
    } catch {
      saved = false
      writeRefused()
      try { localStorage.removeItem(SYNC_KEY) } catch { /* nothing to take back */ }
      if (!getToldNoRoom()) {
        setToldNoRoom(true)
        import('../ui/useUI.js')
          .then(({ useUI }) => useUI.getState().toast(t('This device is out of storage: the change is not saved on it. Signed in, it still goes to the server.')))
          .catch(() => {})
      }
    }

    const willPush = Boolean(push && get().user && !get().presenterMode && !get().isGhost)
    meta.set(S, { base, owed: owed || !saved || (!!joined && storedOwed()) || willPush })
    if (!saved || willPush) saveOwed(true)
    set({ S })
    if (MOBILE) nativePersist(!stamp)
    if (push && get().user) {
      if (!get().ready) { setPushPending(true); return }
      clearTimeout(getPushTm())
      if (push === 'now') {
        setPushTm(null)
        get().pushState()
      } else {
        setPushTm(setTimeout(() => get().pushState(), MOBILE ? 250 : 1500))
      }
    }
  }

  const finishBoot = (extra = {}) => {
    set({ ready: true, ...extra })
    if (getPushPending() && get().user) {
      clearTimeout(getPushTm())
      setPushTm(setTimeout(() => get().pushState(), 1500))
    }
    setPushPending(false)
  }

  const checkRev = async (force = false) => {
    if (!get().user || !get().ready || get().presenterMode || document.visibilityState === 'hidden') return
    if (!force && Date.now() - getLastCheck() < CHECK_MIN_MS) return
    setLastCheck(Date.now())
    if (getAdoptHold()) { if (!getAdopting() && adoptOwed()) get().resumeAdoption(); return }
    const pulling = getPulling()
    if (pulling) return pulling
    const { base } = metaOf()
    if (!base) return get().pullState()
    if (owes()) return get().pushState()
    try {
      const user = get().user
      const { rev, wid, coachAccount } = await api('/api/data/rev')
      const currentUser = get().user
      if (coachAccount && currentUser?.id === user.id &&
          (currentUser.coachId !== coachAccount.coachId ||
            currentUser.role !== coachAccount.role || currentUser.isCoach !== coachAccount.isCoach)) {
        const updatedUser = { ...currentUser, ...coachAccount }
        localStorage.setItem('gym_user', JSON.stringify(updatedUser))
        set({ user: updatedUser })
      }
      if (rev !== base.rev || (base.wid && wid && wid !== base.wid)) return get().pullState()
      confirmed(get().S)
    } catch (e) {
      if (isNetworkError(e) || refused(e)) failed(e)
      else return get().pullState()
    }
  }

  const schedulePoll = () => {
    clearTimeout(getPollTm())
    const needsRetry = Boolean(get()?.user && get()?.ready && (get()?.sync?.offline || get()?.sync?.pending || owes()))
    const delay = needsRetry
      ? Math.min(POLL_MS, POLL_RETRY_MS * Math.pow(2, Math.min(getRetryAttempt(), 3)))
      : POLL_MS
    setPollTm(setTimeout(() => {
      if (needsRetry) setRetryAttempt(getRetryAttempt() + 1)
      checkRev(needsRetry)
      schedulePoll()
    }, delay))
  }

  function startPollListeners() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkRev() })
    window.addEventListener('focus', () => checkRev())
    window.addEventListener('pageshow', e => { if (e.persisted) checkRev() })
    window.addEventListener('online', () => { setRetryAttempt(0); checkRev(true); schedulePoll() })
    onAppActive(() => { setRetryAttempt(0); checkRev(true); schedulePoll() })
    schedulePoll()
  }

  return { refuseStale, persist, finishBoot, checkRev, schedulePoll, startPollListeners }
}
