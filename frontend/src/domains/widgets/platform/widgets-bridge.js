// Capacitor native bridge for BioPad Home Screen Widgets & Quick Settings Tiles.
import { t } from '@shared/lib/i18n/i18n-core.js'
import { MOBILE, isAndroid } from '@app/lib/mobile.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { buildWidgetSnapshot } from '../lib/widget-snapshot.js'
import { buildWidgetTimeline } from '../lib/widget-timeline.js'
import { renderAllWidgetPngs } from '../lib/widget-renderer.js'

let widgetsPluginP = null
const getWidgetsPlugin = () => widgetsPluginP || (widgetsPluginP = (async () => {
  if (!MOBILE) return null
  const { registerPlugin } = await import('@capacitor/core')
  return { BioPadWidgets: registerPlugin('BioPadWidgets') }
})().catch(() => null))

let tilesPluginP = null
const getTilesPlugin = () => tilesPluginP || (tilesPluginP = (async () => {
  if (!(await isAndroid())) return null
  const { registerPlugin } = await import('@capacitor/core')
  return { QuickTiles: registerPlugin('QuickTiles') }
})().catch(() => null))

let syncTimer = null
let cancelPending
let revision = 0
let lastSyncSignature = ''
let cachedActiveIds = undefined
let activeIdsFetchedAt = 0
const ACTIVE_WIDGETS_TTL_MS = 30_000

async function resolveActiveWidgets(p, forceRefresh = false) {
  if (!p?.BioPadWidgets?.getActiveWidgets) return null
  const now = Date.now()
  if (!forceRefresh && cachedActiveIds !== undefined && now - activeIdsFetchedAt < ACTIVE_WIDGETS_TTL_MS) {
    return cachedActiveIds
  }
  try {
    const res = await p.BioPadWidgets.getActiveWidgets()
    if (Array.isArray(res?.widgets)) {
      cachedActiveIds = res.widgets
      activeIdsFetchedAt = now
      return cachedActiveIds
    }
  } catch {
    // Older native binary without getActiveWidgets: fall back to rendering all.
  }
  return null
}

function widgetSnapshotSignature(snap, activeIds) {
  const fasting = snap?.fasting
    ? { ...snap.fasting, nowMs: Math.floor((snap.fasting.nowMs || 0) / 60_000) }
    : null
  return JSON.stringify({
    active: activeIds ? [...activeIds].sort() : 'all',
    day: snap?.day,
    isFa: snap?.isFa,
    appearance: snap?.appearance,
    today: snap?.today,
    stats: snap?.stats,
    week: snap?.week,
    heatmap: snap?.heatmap,
    body: snap?.body,
    muscles: snap?.muscles,
    water: snap?.water,
    protein: snap?.protein,
    kcal: snap?.kcal,
    meals: snap?.meals,
    fasting,
  })
}

export async function syncHomeWidgets(S, { immediate = false } = {}) {
  if (!MOBILE || !S) return false
  clearTimeout(syncTimer)
  cancelPending?.(false)
  cancelPending = null
  const request = ++revision
  const run = async () => {
    const p = await getWidgetsPlugin()
    if (!p || request !== revision) return false
    const activeIds = await resolveActiveWidgets(p, immediate)
    if (request !== revision) return false
    if (Array.isArray(activeIds) && activeIds.length === 0) {
      lastSyncSignature = ''
      return false
    }
    const now = new Date()
    const snap = buildWidgetSnapshot(S, now)
    const sig = widgetSnapshotSignature(snap, activeIds)
    if (!immediate && sig === lastSyncSignature) return false
    lastSyncSignature = sig
    const images = renderAllWidgetPngs(snap, activeIds)
    const schedule = buildWidgetTimeline(S, now, snap, images, undefined, activeIds)
    await p.BioPadWidgets.sync({
      schedule: JSON.stringify(schedule),
      snapshot: JSON.stringify(snap),
      glass: snap.appearance.glass,
      opacity: snap.appearance.opacity,
      cardLight: snap.appearance.cardLight,
      cardDark: snap.appearance.cardDark,
      waterMl: snap.water.valueMl,
      waterGoalMl: snap.water.goalMl,
      proteinG: snap.protein.valueG,
      proteinGoalG: snap.protein.goalG,
      day: snap.day,
      isFa: snap.isFa,
      imagesLight: images.light,
      imagesDark: images.dark,
    })
    return true
  }
  if (immediate) return run().catch(() => false)
  return new Promise(resolve => {
    cancelPending = resolve
    syncTimer = setTimeout(() => {
      cancelPending = null
      run().then(resolve).catch(() => resolve(false))
    }, 1500)
  })
}

export async function canPinWidgets() {
  if (!(await isAndroid())) return false
  const p = await getWidgetsPlugin()
  if (!p) return false
  try {
    const res = await p.BioPadWidgets.canPin()
    return !!res?.supported
  } catch {
    return false
  }
}

export async function pinHomeWidget(widgetId) {
  if (!(await isAndroid())) return { ok: false, reason: 'unsupported' }
  const p = await getWidgetsPlugin()
  if (!p) return { ok: false, reason: 'unavailable' }
  try {
    const res = await p.BioPadWidgets.pin({ widget: widgetId })
    return { ok: !!res?.requested, reason: res?.reason || null }
  } catch {
    return { ok: false, reason: 'failed' }
  }
}

// Pure helper to apply pending Home Screen quick-add events to BioPad state S.
export function applyPendingWidgetLogs(S, entries, fallbackDay = todayISO()) {
  if (!S || !Array.isArray(entries) || !entries.length) return 0
  let applied = 0
  for (const item of entries) {
    const day = item?.day || fallbackDay
    if (item?.kind === 'water') {
      const ml = Math.max(0, Number(item.amount) || 250)
      if (!ml) continue
      if (!S.calories) S.calories = { waterGlassesByDate: {}, days: {} }
      if (!S.calories.waterGlassesByDate) S.calories.waterGlassesByDate = {}
      const addGlasses = Math.round((ml / 250) * 100) / 100
      S.calories.waterGlassesByDate[day] = (Number(S.calories.waterGlassesByDate[day]) || 0) + addGlasses
      applied++
    } else if (item?.kind === 'protein') {
      const grams = Math.max(0, Number(item.amount) || 24)
      if (!grams) continue
      if (!S.nutrition) S.nutrition = { logs: {} }
      if (!S.nutrition.logs) S.nutrition.logs = {}
      const prev = S.nutrition.logs[day] || {}
      S.nutrition.logs[day] = { ...prev, protein: (Number(prev.protein) || 0) + grams }
      applied++
    }
  }
  return applied
}

export async function drainPendingWidgetLogs(update) {
  if (!MOBILE || typeof update !== 'function') return 0
  const p = await getWidgetsPlugin()
  if (!p) return 0
  try {
    const res = await p.BioPadWidgets.consumePending()
    const entries = Array.isArray(res?.entries) ? res.entries : []
    if (!entries.length) return 0
    let count = 0
    update(s => { count = applyPendingWidgetLogs(s, entries) })
    return count
  } catch {
    return 0
  }
}

export async function syncQuickTiles(S) {
  if (!(await isAndroid()) || !S) return false
  const p = await getTilesPlugin()
  if (!p) return false
  const snap = buildWidgetSnapshot(S)
  const isFa = snap.isFa
  const gymName = S?.membership?.gymName || (t("Gym Pass"))
  try {
    await p.QuickTiles.update({
      todayLabel: t("Today's Workout"),
      today: snap.today.title,
      passLabel: t("Gym Pass"),
      pass: gymName,
    })
    return true
  } catch {
    return false
  }
}

export async function canAddQuickTile() {
  if (!(await isAndroid())) return false
  const p = await getTilesPlugin()
  if (!p) return false
  try {
    const res = await p.QuickTiles.canAdd()
    return !!res?.supported
  } catch {
    return false
  }
}

export async function addQuickTile(tile) {
  if (!(await isAndroid())) return 'unsupported'
  const p = await getTilesPlugin()
  if (!p) return 'unsupported'
  try {
    const res = await p.QuickTiles.add({ tile })
    return res?.status || 'unsupported'
  } catch {
    return 'unsupported'
  }
}
