import { useCallback } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { vibrate } from '@app/lib/sound.js'
import { activateAddon, toggleAddon } from '@domains/addons/lib/addon-store.js'
import {
  FASTING_ADDON_ID,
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
      draft.fasting = { ...normalizeFasting(draft.fasting), ...next }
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

  const endFast = useCallback(() => {
    commit(
      { isFasting: false, startTime: Date.now() },
      isFa ? 'پنجره تغذیه شروع شد' : 'Eating window started'
    )
  }, [commit, isFa])

  const resetFast = useCallback(() => {
    commit({ startTime: null, isFasting: true }, isFa ? 'فست ریست شد' : 'Fast reset')
  }, [commit, isFa])

  const setProtocol = useCallback(protocolId => commit({ protocol: protocolId }), [commit])

  const setReminder = useCallback(on => commit({ reminder: Boolean(on) }), [commit])

  const enable = useCallback(() => {
    activateAddon(update, FASTING_ADDON_ID, toast, isFa)
  }, [update, toast, isFa])

  const disable = useCallback(() => {
    toggleAddon(update, FASTING_ADDON_ID, false, toast, isFa)
  }, [update, toast, isFa])

  return { startNow, startAt, endFast, resetFast, setProtocol, setReminder, enable, disable }
}
