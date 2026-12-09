// Live Workout ongoing notification (Android) & Live Activity / Dynamic Island (iOS) bridge.
import { MOBILE, isAndroid, isIOS } from '@app/lib/mobile.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function buildLiveWorkoutPayload(active, rest = null, lang = 'fa') {
  if (!active || active.editingWorkoutId) return null
  const isFa = lang === 'fa'
  const exercises = Array.isArray(active.ex) ? active.ex : []
  const totalExercises = exercises.length

  let currentIdx = 0
  let totalSets = 0
  let doneSets = 0
  const segments = []
  const doneSegments = []

  exercises.forEach((ex, i) => {
    const sets = Array.isArray(ex?.sets) ? ex.sets : []
    const exTotal = Math.max(1, sets.length)
    const exDone = sets.filter(s => s?.done).length
    totalSets += exTotal
    doneSets += exDone
    segments.push(exTotal)
    doneSegments.push(exDone >= exTotal)
    if (exDone < exTotal && currentIdx === 0 && i > 0 && doneSegments[0]) {
      currentIdx = i
    }
  })

  // Find first incomplete exercise
  const firstPending = doneSegments.findIndex(d => !d)
  if (firstPending >= 0) currentIdx = firstPending
  else if (totalExercises > 0) currentIdx = totalExercises - 1

  const curEx = exercises[currentIdx]
  const nextEx = exercises[currentIdx + 1]
  const curSets = Array.isArray(curEx?.sets) ? curEx.sets : []
  const curDone = curSets.filter(s => s?.done).length
  const title = curEx?.name || active.name || (isFa ? 'تمرین بیوپاد' : 'BioPad Workout')
  const setInfo = isFa
    ? `ست ${toPersianDigits(String(Math.min(curDone + 1, Math.max(1, curSets.length))))} از ${toPersianDigits(String(Math.max(1, curSets.length)))}`
    : `Set ${Math.min(curDone + 1, Math.max(1, curSets.length))} of ${Math.max(1, curSets.length)}`

  const resting = !!(rest && rest.endsAt && rest.endsAt > Date.now() && !rest.paused)
  const paused = !!(rest?.paused || active.paused)
  const startedAt = Number(active.start) || Date.now()

  const actions = resting
    ? [
        { id: 'skip_rest', label: isFa ? 'رد استراحت' : 'Skip Rest' },
        { id: 'plus_15', label: isFa ? '+۱۵ ثانیه' : '+15s' },
      ]
    : [
        { id: 'open', label: isFa ? 'باز کردن تمرین' : 'Open' },
        { id: paused ? 'resume' : 'pause', label: paused ? (isFa ? 'ادامه' : 'Resume') : (isFa ? 'توقف' : 'Pause') },
      ]

  return {
    title,
    detail: setInfo,
    next: nextEx?.name ? (isFa ? `بعدی: ${nextEx.name}` : `Next: ${nextEx.name}`) : '',
    index: currentIdx,
    total: totalExercises,
    progress: doneSets,
    totalSets: Math.max(1, totalSets),
    segments,
    done: doneSegments,
    startedAt,
    resting,
    restEnd: resting ? rest.endsAt : 0,
    restLabel: isFa ? 'استراحت' : 'Rest',
    paused,
    chip: `${isFa ? toPersianDigits(String(doneSets)) : doneSets}/${isFa ? toPersianDigits(String(Math.max(1, totalSets))) : Math.max(1, totalSets)}`,
    isFa,
    actions,
  }
}

let androidPluginP = null
const getAndroidLive = () => androidPluginP || (androidPluginP = (async () => {
  if (!(await isAndroid())) return null
  const { registerPlugin } = await import('@capacitor/core')
  return { LiveWorkout: registerPlugin('LiveWorkout') }
})().catch(() => null))

let iosPluginP = null
const getIosLive = () => iosPluginP || (iosPluginP = (async () => {
  if (!(await isIOS())) return null
  const { registerPlugin } = await import('@capacitor/core')
  return { LiveActivity: registerPlugin('LiveActivity') }
})().catch(() => null))

export async function syncLiveWorkout(active, rest = null, lang = 'fa') {
  if (!MOBILE) return false
  const payload = buildLiveWorkoutPayload(active, rest, lang)
  const [ap, ip] = await Promise.all([getAndroidLive(), getIosLive()])
  if (!payload) {
    if (ap) await ap.LiveWorkout.stop().catch(() => {})
    if (ip) await ip.LiveActivity.end().catch(() => {})
    return true
  }
  if (ap) await ap.LiveWorkout.update(payload).catch(() => {})
  if (ip) await ip.LiveActivity.update(payload).catch(() => {})
  return true
}

export async function stopLiveWorkout() {
  if (!MOBILE) return
  const [ap, ip] = await Promise.all([getAndroidLive(), getIosLive()])
  if (ap) await ap.LiveWorkout.stop().catch(() => {})
  if (ip) await ip.LiveActivity.end().catch(() => {})
}

export function bindLiveWorkoutActions(handler) {
  if (!MOBILE || typeof handler !== 'function') return () => {}
  let sub = null
  getAndroidLive()
    .then(p => p && p.LiveWorkout.addListener('liveAction', ev => handler(ev)))
    .then(handle => { sub = handle })
    .catch(() => {})
  return () => { sub?.remove?.() }
}
