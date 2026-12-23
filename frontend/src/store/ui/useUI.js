import { create } from 'zustand'
import { uid } from '@shared/lib/i18n/format.js'
import { beep, chime, vibrate, alertBuzz } from '@app/lib/sound.js'
import { restSoundOf } from '@domains/workout/lib/rest-sounds.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { MOBILE } from '@app/lib/mobile.js'
import { bindNativeRest, disarmRestAlert, holdRestAlert } from '@domains/workout/lib/rest-alert.js'
import { useStore } from '../core/useStore.js'
import { REST_MAX } from '@domains/workout/lib/progression/duration.js'
import {
  bookRestEnd, cancelPushRestTimer, maybeRestNotification,
  getPageHiddenAt, setPageHiddenAt, resetPageHiddenAt,
} from './ui-rest-alerts.js'
import {
  REST_KEY, WORK_KEY, MAX_WORK_OVERTIME_SEC,
  ownerSet, ownerDone, saveRest, saveWork, createTimerRestorers,
} from './ui-timer-persist.js'

export { REST_KEY, WORK_KEY }

let toastTm = null
const TOAST_MS = 2200
const TOAST_ACTION_MS = 5000
let toastLeft = 0
let toastT0 = 0
let toastPaused = false
let toastSeq = 0
const runToast = set => {
  toastPaused = false
  toastT0 = Date.now()
  clearTimeout(toastTm)
  toastTm = setTimeout(() => set({ toastMsg: '', toastAction: null }), toastLeft)
}

let timerInt = null
let timerTick = null
let workInt = null
let workTick = null
let workDone = null

const stopWorkTicking = () => {
  if (workInt) clearInterval(workInt); workInt = null
  if (workTick) document.removeEventListener('visibilitychange', workTick); workTick = null
}

const runWork = (set, get) => {
  stopWorkTicking()
  workTick = () => {
    const wk = get().work
    if (!wk) return
    const left = Math.max(wk.overtime ? -MAX_WORK_OVERTIME_SEC : 0, Math.round((wk.endsAt - Date.now()) / 1000))
    const seenLive = !document.hidden && getPageHiddenAt() === null
    if (!document.hidden) setPageHiddenAt(null)
    if (left === wk.left) return
    const { S: st } = useStore.getState()
    const snd = st.sound, endSound = restSoundOf(st)
    if (left <= 0) {
      if (seenLive && !wk.alerted) {
        chime(snd, endSound)
        alertBuzz([200, 100, 200]); get().flashTimer()
      }
      if (wk.overtime && left > -MAX_WORK_OVERTIME_SEC) { set({ work: { ...wk, left, alerted: true } }); return }
      const done = workDone || ownerDone(wk)
      get().stopWork()
      if (done) done(wk.total - left, { chimed: seenLive && !wk.alerted })
      return
    }
    if (left <= 3) beep(snd, 660, 0.1)
    set({ work: { ...wk, left } })
  }
  workInt = setInterval(workTick, 1000)
  document.addEventListener('visibilitychange', workTick)
}

const stopRestTicking = () => {
  if (timerInt) clearInterval(timerInt); timerInt = null
  if (timerTick) document.removeEventListener('visibilitychange', timerTick); timerTick = null
}

const runRest = (set, get) => {
  stopRestTicking()
  timerTick = () => {
    const tm = get().timer
    if (!tm || tm.ready || tm.paused) return
    const left = Math.max(0, Math.round((tm.endsAt - Date.now()) / 1000))
    const seenLive = !document.hidden && getPageHiddenAt() === null
    if (!document.hidden) setPageHiddenAt(null)
    if (left === tm.left) return
    const { S: st } = useStore.getState()
    const snd = st.sound, endSound = restSoundOf(st)
    if (left <= 0 && tm.kind === 'switch') {
      if (seenLive) { chime(snd, endSound); alertBuzz([200, 100, 200]); get().flashTimer() }
      stopRestTicking()
      set({ timer: null })
      return
    }
    if (left <= 0) {
      if (seenLive) {
        if (st.alarmStyle !== 'vibrate') chime(snd, endSound)
        alertBuzz([200, 100, 200]); get().flashTimer()
        if (st.restGlow !== false && typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('biopad:rest-glow'))
        }
      }
      get().toast(t('Rest’s over. Next set!'))
      if (!MOBILE) maybeRestNotification()
      cancelPushRestTimer()
      stopRestTicking()
      set({ timer: { ...tm, left: 0, ready: true } })
      return
    }
    if (left <= 3) beep(snd, 660, 0.1)
    set({ timer: { ...tm, left } })
  }
  timerInt = setInterval(timerTick, 1000)
  document.addEventListener('visibilitychange', timerTick)
}

export const useUI = create((set, get) => ({
  sheets: [],
  toastMsg: '',
  toastAction: null,
  swipeHint: null,
  setFlash: null,
  timer: null,
  work: null,
  timerFlashId: 0,

  flashTimer() {
    if (!useStore.getState().S.timerFlash) return
    set(s => ({ timerFlashId: s.timerFlashId + 1 }))
  },

  openSheet(render, { kind = 'sheet', locked = false, cls = '' } = {}) {
    const id = uid()
    set(s => ({ sheets: [...s.sheets, { id, render, kind, locked, cls }] }))
    const close = () => get().closeSheet(id)
    return { id, close, lock: v => set(s => ({ sheets: s.sheets.map(x => x.id === id ? { ...x, locked: v } : x) })) }
  },
  closeSheet(id) { set(s => ({ sheets: s.sheets.filter(x => x.id !== id) })) },
  closeAll() { set({ sheets: [] }) },

  toast(msg, { action, onAction, ms } = {}) {
    const withAction = !!(action && typeof onAction === 'function')
    clearTimeout(toastTm)
    toastLeft = ms || (withAction ? TOAST_ACTION_MS : TOAST_MS)
    toastSeq += 1
    set({ toastMsg: msg, toastAction: withAction ? { label: action, run: onAction, id: toastSeq } : null })
    if (useStore.getState().S?.toastSound) beep(true, 880, 0.05)
    runToast(set)
  },
  runToastAction() {
    const act = get().toastAction
    if (!act) return
    clearTimeout(toastTm)
    set({ toastMsg: '', toastAction: null })
    act.run()
  },
  pauseToast() {
    if (!get().toastAction || toastPaused) return
    toastPaused = true
    clearTimeout(toastTm)
    toastLeft = Math.max(400, toastLeft - (Date.now() - toastT0))
  },
  resumeToast() {
    if (!toastPaused) return
    toastPaused = false
    if (get().toastMsg) runToast(set)
  },

  startRest(sec, forIdx, { kind, forSet } = {}) {
    get().stopRest()
    if (!(sec > 0)) return
    get().abandonWork()
    resetPageHiddenAt()
    const endsAt = Date.now() + sec * 1000
    set({ timer: { left: sec, total: sec, endsAt, forIdx, ...(forSet != null ? { forSet } : {}), ...(kind === 'switch' ? { kind } : {}) } })
    bookRestEnd(endsAt, sec, kind, () => get().timer)
    runRest(set, get)
  },
  pauseRest() {
    const tm = get().timer
    if (!tm || tm.ready || tm.paused) return
    stopRestTicking()
    cancelPushRestTimer()
    const left = Math.max(1, Math.round((tm.endsAt - Date.now()) / 1000))
    holdRestAlert(left, tm.total)
    set({ timer: { ...tm, left, paused: true } })
  },
  resumeRest() {
    const tm = get().timer
    if (!tm?.paused) return
    const { paused, ...rest } = tm
    resetPageHiddenAt()
    const endsAt = Date.now() + tm.left * 1000
    set({ timer: { ...rest, endsAt } })
    bookRestEnd(endsAt, tm.total, tm.kind, () => get().timer)
    runRest(set, get)
  },
  addRest(sec) {
    const tm = get().timer
    if (!tm) return
    if (tm.ready) { if (sec > 0) get().startRest(Math.min(sec, REST_MAX), tm.forIdx, { forSet: tm.forSet }); else get().stopRest(); return }
    if (sec > 0) sec = Math.min(sec, Math.max(0, REST_MAX - tm.left))
    if (!sec) return
    const left = tm.left + sec
    if (left <= 0) { get().stopRest(); return }
    const total = Math.max(tm.total || left, left)
    if (tm.paused) { set({ timer: { ...tm, left, total } }); holdRestAlert(left, total); return }
    const endsAt = tm.endsAt + sec * 1000
    set({ timer: { ...tm, left, total, endsAt } })
    bookRestEnd(endsAt, total, tm.kind, () => get().timer)
  },
  shiftRestOwner(at, delta) {
    const tm = get().timer
    if (!tm || !(tm.forIdx >= at)) return
    set({ timer: { ...tm, forIdx: tm.forIdx + delta } })
  },
  followNativeRest({ endsAt, left, total, paused }) {
    const tm = get().timer
    const forIdx = tm?.forIdx
    const kind = { ...(tm?.kind === 'switch' ? { kind: 'switch' } : {}), ...(tm?.forSet != null ? { forSet: tm.forSet } : {}) }
    if (paused) {
      stopRestTicking()
      set({ timer: { left, total, endsAt, forIdx, ...kind, paused: true } })
      return
    }
    const ticking = !!timerInt && !!tm && !tm.paused && !tm.ready
    set({ timer: { left, total, endsAt, forIdx, ...kind } })
    if (ticking) return
    resetPageHiddenAt()
    runRest(set, get)
  },
  stopRest() {
    stopRestTicking()
    disarmRestAlert()
    if (get().timer) cancelPushRestTimer()
    set({ timer: null })
  },

  startWork(sec, label, onDone, owner = null) {
    get().abandonWork()
    get().stopRest()
    const total = Math.max(1, Math.round(sec) || 1)
    const endsAt = Date.now() + total * 1000
    workDone = onDone
    resetPageHiddenAt()
    set({ work: { left: total, total, endsAt, label, overtime: useStore.getState().S.timedSetOvertime === true, ...(owner ? { owner } : {}) } })
    runWork(set, get)
  },
  bindWork(make) {
    const wk = get().work
    if (!wk?.owner || workDone || !ownerSet(wk.owner)) return
    workDone = make(wk)
  },
  finishWorkEarly() {
    const wk = get().work
    if (!wk) return
    const startedAt = wk.endsAt - wk.total * 1000
    const elapsed = Math.max(1, Math.min(wk.total + (wk.overtime ? MAX_WORK_OVERTIME_SEC : 0), Math.round((Date.now() - startedAt) / 1000)))
    const done = workDone || ownerDone(wk)
    vibrate(30)
    get().stopWork()
    if (done) done(elapsed)
  },
  abandonWork() {
    const wk = get().work
    if (!wk) { get().stopWork(); return }
    const elapsed = wk.total - wk.left
    const done = workDone || ownerDone(wk)
    get().stopWork()
    if (done && elapsed >= 2) done(elapsed, { abandoned: true })
  },
  stopWork() {
    stopWorkTicking()
    workDone = null
    set({ work: null })
  },
}))

const { restoreRest, restoreWork } = createTimerRestorers({ useUI, runRest, runWork })
export { restoreRest, restoreWork }

useUI.subscribe((s, prev) => { if (s.timer !== prev.timer) saveRest(s.timer) })
restoreRest()

useUI.subscribe((s, prev) => {
  if (s.work !== prev.work && (!s.work || !prev.work || s.work.owner !== prev.work.owner || s.work.endsAt !== prev.work.endsAt || s.work.alerted !== prev.work.alerted)) {
    saveWork(s.work)
  }
})
restoreWork()

bindNativeRest(ev => {
  if (!ev) return
  if (ev.type === 'skip') { useUI.getState().stopRest(); return }
  const left = Math.ceil((ev.leftMs || 0) / 1000)
  if (!(left > 0)) return
  const total = Math.max(left, Math.round((ev.totalMs || 0) / 1000))
  useUI.getState().followNativeRest({ endsAt: ev.endsAt, left, total, paused: !!ev.paused })
})
