import { useCallback } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { vibrate } from '@app/lib/sound.js'
import { activateAddon, toggleAddon } from '@domains/addons/lib/addon-store.js'
import {
  FASTING_ADDON_ID,
  FASTING_HISTORY_LIMIT,
  normalizeFasting,
  protocolById,
  fastingWindow,
  formatClock,
} from '@domains/nutrition/lib/fasting/fasting.js'

function startMessage(protocolId, startMs, isFa, isFasting = true) {
  const protocol = protocolById(protocolId)
  const window = fastingWindow({ protocol: protocolId, isFasting, startTime: startMs }, startMs)
  const ends = formatClock(window.endMs, { isFa, nowMs: startMs }).text
  if (!isFasting) {
    return isFa ? `پنجره غذا شروع شد؛ پایان ${ends}` : `Eating window started; ends ${ends}`
  }
  return isFa ? `فست ${protocol.shortFa} شروع شد؛ پایان ${ends}` : `Fast ${protocol.shortFa} started; ends ${ends}`
}

// Every card that can start or end a fast goes through here, so the same tap produces the same
// write, the same toast (carrying the absolute end clock time) and the same haptic.
export function useFastingActions() {
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const commit = useCallback((next, message) => {
    try { vibrate(6) } catch { /* no haptics on the web */ }
    update(draft => {
      const state = normalizeFasting(draft.fasting)
      draft.fasting = { ...state, ...(typeof next === 'function' ? next(state) : next) }
    })
    if (message && toast) toast(message)
  }, [update, toast])

  const startNow = useCallback(protocolId => {
    const id = protocolId || normalizeFasting(useStore.getState().S?.fasting).protocol
    const now = Date.now()
    commit({ protocol: id, isFasting: true, startTime: now }, startMessage(id, now, isFa))
  }, [commit, isFa])

  const startAt = useCallback((startMs, protocolId, extra = {}) => {
    const id = protocolId || normalizeFasting(useStore.getState().S?.fasting).protocol
    const at = Number.isFinite(startMs) ? startMs : Date.now()
    const isFasting = extra.isFasting !== false
    commit({ protocol: id, isFasting: true, startTime: at, ...extra }, startMessage(id, at, isFa, isFasting))
  }, [commit, isFa])

  const endFast = useCallback(endedAt => {
    const state = normalizeFasting(useStore.getState().S?.fasting)
    if (!state.isFasting || !state.startTime) return
    const now = Date.now()
    const startTime = Number.isFinite(endedAt) ? endedAt : now
    if (startTime < state.startTime || startTime > now) return
    commit(current => {
      if (!current.isFasting || current.startTime !== state.startTime || startTime < current.startTime) return {}
      return {
        isFasting: false,
        startTime,
        history: [
          { startMs: current.startTime, endMs: startTime, protocol: current.protocol },
          ...current.history,
        ].slice(0, FASTING_HISTORY_LIMIT),
      }
    })
    const saved = useStore.getState().S?.fasting
    if (saved?.isFasting === false && saved.startTime === startTime) {
      toast?.(isFa ? 'پنجره تغذیه شروع شد' : 'Eating window started')
    }
  }, [commit, isFa, toast])

  const logPastFast = useCallback(entry => {
    const { startMs, endMs } = entry
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs <= 0 || endMs <= startMs || endMs > Date.now()) return 'invalid'
    const state = normalizeFasting(useStore.getState().S?.fasting)
    if ((state.isFasting && state.startTime && endMs > state.startTime)
      || state.history.some(item => item?.startMs < endMs && item?.endMs > startMs)) return 'overlap'
    const history = [entry, ...state.history]
      .filter(item => Number.isFinite(item?.endMs))
      .sort((a, b) => b.endMs - a.endMs)
      .slice(0, FASTING_HISTORY_LIMIT)
    if (!history.includes(entry)) return 'outside'
    commit({ history }, isFa ? 'ناشتایی در سابقه ثبت شد' : 'Fast saved to history')
    return null
  }, [commit, isFa])

  const resetFast = useCallback(() => {
    commit({ startTime: null, isFasting: true }, isFa ? 'فست ریست شد' : 'Fast reset')
  }, [commit, isFa])

  const savePlan = useCallback((day, session) => {
    commit(state => {
      const plan = { ...state.plan }
      if (session) plan[day] = session
      else delete plan[day]
      return { plan }
    }, session ? (isFa ? 'برنامه ناشتایی ذخیره شد' : 'Fasting plan saved') : undefined)
  }, [commit, isFa])

  const setProtocol = useCallback(protocolId => commit({ protocol: protocolId }), [commit])

  const setReminder = useCallback(on => commit({ reminder: Boolean(on) }), [commit])

  const enable = useCallback(() => {
    activateAddon(update, FASTING_ADDON_ID, toast, isFa)
  }, [update, toast, isFa])

  const disable = useCallback(() => {
    toggleAddon(update, FASTING_ADDON_ID, false, toast, isFa)
  }, [update, toast, isFa])

  return { startNow, startAt, endFast, logPastFast, resetFast, savePlan, setProtocol, setReminder, enable, disable }
}
