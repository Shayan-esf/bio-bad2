import { t } from '@shared/lib/i18n/i18n-core.js'
import { fastingWindow, STALE_HOURS } from '@domains/nutrition/lib/fasting/fasting.js'
import { isoOf } from '@shared/lib/i18n/format.js'
import { dailyData } from './widget-snapshot.js'
import { dailyIds } from './blue-widgets.js'
import { renderWidgetPng } from './widget-renderer.js'

// Native hosts can select a dated image even if the webview is suspended.
// Slots are reused across syncs so the cache never grows with calendar dates.
export function buildWidgetTimeline(S, now, current, images, render = renderWidgetPng, activeIds = null) {
  const schedule = {}
  const filter = activeIds ? new Set(activeIds) : null
  const activeDailyIds = filter ? dailyIds.filter(id => filter.has(id)) : dailyIds
  if (!activeDailyIds.length) return schedule
  const future = { ...S, active: null }
  const slots = new Map()
  function save(id, data, index) {
    const { fasting: f } = data
    const signature = id + JSON.stringify(id === 'fasting'
      ? [f.phase, f.status, f.pct, new Date(f.nowMs).getTimezoneOffset()] : data[id])
    if (slots.has(signature)) return slots.get(signature)
    const key = id + '_' + index
    images.light[key] = render(id, data, false)
    images.dark[key] = render(id, data, true)
    slots.set(signature, key)
    return key
  }
  for (let offset = 1; offset <= 7; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate()+offset)
    const data = { ...current, ...dailyData(future,date), day: isoOf(date) }
    const row = schedule[data.day] = {}
    for (const id of activeDailyIds) {
      if (id === 'fasting' && !data.fasting.startMs) row[id] = id
      else row[id] = save(id,data,offset)
    }
  }
  const fast = current.fasting
  if ((!filter || filter.has('fasting')) && fast.startMs && !fast.isStale) {
    const boundaries = [fast.endMs, fast.startMs + STALE_HOURS*3600000 + 1]
    for (const [i,ms] of boundaries.entries()) {
      if (ms <= now.getTime()) continue
      const fasting = { ...fastingWindow(S.fasting,ms), nowMs: ms }
      schedule['at_' + ms] = { fasting: save('fasting',{ ...current, fasting },9+i) }
    }
  }
  // Never present an old session as today's after the cached week expires.
  const expired = {}
  if (!filter || filter.has('today')) {
    const unknown = { ...current, today: { body: current.today.body,
      title: current.isFa ? 'به‌روزرسانی برنامه' : t("Refresh schedule"), muscleLoad: {} } }
    expired.today = save('today',unknown,8)
  }
  const expiredDaily = ['water','meals','kcal'].filter(id => !filter || filter.has(id))
  if (expiredDaily.length) {
    const empty = dailyData({ lang: current.lang, calories: { ...S.calories, days: {}, waterGlassesByDate: {} } },now)
    for (const id of expiredDaily) {
      expired[id] = save(id,{ ...current, [id]: empty[id] },8)
    }
  }
  if (Object.keys(expired).length) schedule.expired = expired
  return schedule
}
