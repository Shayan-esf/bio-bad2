import { allExercises, normalizeStr } from '@domains/exercises/lib/exercises.js'
import { loadOfRoutine, MUSCLE_NAME, rankOf } from '@domains/exercises/lib/muscles.js'
import { queueOf } from '@domains/sync/lib/queue.js'
import { effectiveRoutines, lastEntryFor, nextTrainingDay, setLabel, workoutDay } from '@domains/workout/lib/history/history.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { best1RM } from '@domains/workout/lib/progression/onerm.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { findExerciseInText } from './assistant-exercise-matcher.js'
import { AI_SHORTCUTS } from './assistant-prompt-bank.js'
import { quickSwapAlternatives, quickSwapContext } from './quick-swap.js'

const swapRequest = /تعویض|جایگزین|اشغال|دستگاه\s+(?:پر|شلوغ)|\b(?:swap|substitute|machine is busy)\b/i
const currentRequest = /(?:تعویض فوری|حرکت فعلی|دستگاه فعلی)|^دستگاه (?:پر(?:ه| است)?|اشغال(?:ه| است)?|شلوغ(?:ه| است)?)[؟?!\s]*$/i
const nameOf = exercise => exerciseNameFor(exercise) || exercise.n || exercise.id
const askSwap = 'اسم حرکت یا دستگاهی که می‌خواهی عوض کنی چیست؟'
const askEstimate = 'برای کدام حرکت می‌خواهی 1RM را از روی رکوردهای ثبت‌شده حساب کنم؟'
const shortcuts = Object.fromEntries(AI_SHORTCUTS.map(item => [item.id, item.prompt]))
const words = text => normalizeStr(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

function analyzeCurrentProgram(state, today) {
  const saved = state?.routines || []
  const plan = { ...state, routines: saved }
  const queue = queueOf(plan)
  const ids = new Set([
    ...Object.values(plan.week || {}).flatMap(day => [].concat(day || [])),
    ...(queue?.ids || []),
    ...effectiveRoutines(plan, today).map(routine => routine.id),
  ])
  const routines = saved.filter(routine => ids.has(routine.id) && routine.ex?.length)
  if (!routines.length) return 'برنامهٔ تمرینی فعالی با حرکت ثبت‌شده پیدا نشد. برای تحلیل، یک جلسه به تقویم یا صف تمرین اضافه کن.'

  const catalogue = Object.fromEntries(allExercises(plan).map(exercise => [exercise.id, exercise]))
  const name = movement => movement.name || (catalogue[movement.id] ? nameOf(catalogue[movement.id]) : movement.id)
  const load = {}
  const lines = []
  const improvements = []
  for (const routine of routines) {
    const label = routine.name || routine.id
    const prescribed = routine.ex.filter(movement => Number(movement.sets) > 0)
    const setCount = prescribed.reduce((sum, movement) => sum + Number(movement.sets), 0)
    const logged = routine.ex.filter(movement => lastEntryFor(plan, movement.id, routine.id)?.rid === routine.id)
    lines.push(`• ${label} · ${routine.ex.length} حرکت · ${setCount} ست کاریِ تعیین‌شده · ${logged.length} حرکت با سابقه در همین جلسه`)
    for (const [muscle, sets] of Object.entries(loadOfRoutine({ ex: prescribed }, catalogue))) {
      load[muscle] = (load[muscle] || 0) + sets
    }
    const unspecified = routine.ex.filter(movement => !(Number(movement.sets) > 0))
    if (unspecified.length) improvements.push(`برای ${unspecified.map(name).join('، ')} در «${label}» تعداد ست کاری تعیین کن.`)
    const unlogged = routine.ex.find(movement => !logged.includes(movement))
    if (unlogged) improvements.push(`در اجرای بعدی «${label}»، عملکرد «${name(unlogged)}» را ثبت کن تا برای مقایسهٔ جلسهٔ بعد مبنا داشته باشی.`)
  }

  const worked = rankOf(load).worked
  if (worked.length > 1) {
    const [most] = worked
    const least = worked.at(-1)
    if (load[most] >= 2 * load[least]) {
      improvements.push(`بیشترین سهم ست‌های برنامه برای ${t(MUSCLE_NAME[most] || most)} و کمترین سهم بین عضلات تمرین‌داده‌شده برای ${t(MUSCLE_NAME[least] || least)} است. اگر رشد این دو برایت اولویت یکسانی دارد، توزیع ست‌ها را مرور کن.`)
    }
  }
  if (!improvements.length) {
    improvements.push('برای تصمیم دربارهٔ افزایش وزنه، ست‌های دو اجرای بعدی همین جلسه‌ها را با اهداف تکرار برنامه مقایسه کن.')
  }
  return `تحلیل برنامهٔ فعلی بر اساس برنامه و تاریخچهٔ بیوپاد\n\n${lines.join('\n')}\n\n**پیشنهاد برای بهبود**\n${improvements.map(item => `• ${item}`).join('\n')}`
}

function namedExercise(text, catalogue) {
  const normalizedText = ` ${words(text)} `
  let match
  for (const exercise of catalogue) {
    for (const name of [exercise.n, nameOf(exercise)]) {
      const normalized = words(name || '')
      if (normalized.length >= 3 && normalizedText.includes(` ${normalized} `) && normalized.length > (match?.length || 0)) {
        match = { exercise, length: normalized.length }
      }
    }
  }
  return match?.exercise || findExerciseInText(text)
}

export function answerWorkoutShortcut(message, state, active = state?.active, history = []) {
  const text = String(message || '').trim()
  const result = { provider: 'workout-data', isLiveLlm: false, exercises: [], metrics: [], suggestions: [] }
  const entries = active?.editingWorkoutId ? [] : active?.entries ?? []
  const index = active?.cur ?? 0
  const entry = entries[index]

  if (text === shortcuts.current_program_analysis) {
    return { ...result, reply: analyzeCurrentProgram(state, todayISO()) }
  }

  if (text === shortcuts.next_training_day || text === shortcuts.planned_exercise_history) {
    const today = todayISO()
    const savedState = state?.routines ? state : { ...state, routines: [] }
    const catalogue = new Map(allExercises(savedState).map(exercise => [exercise.id, exercise]))
    const exerciseName = exercise => {
      const known = catalogue.get(exercise.id)
      return exercise.name || (known ? nameOf(known) : exercise.id)
    }

    if (text === shortcuts.next_training_day) {
      const next = nextTrainingDay(savedState, today)
      if (!next) return { ...result, reply: 'در تقویم هفت روز آینده جلسه‌ای با حرکت ثبت‌شده پیدا نشد.' }
      const sessions = next.routines.filter(routine => routine.ex?.length).map(routine =>
        `**${routine.name}**\n• ${routine.ex.map(exerciseName).join('، ')}`)
      return { ...result, reply: `جلسهٔ بعدی در تقویم · ${fmtDate(next.iso, true, true)}\n\n${sessions.join('\n\n')}` }
    }

    const planned = entries.length
      ? entries.map(exercise => ({ exercise, routineId: exercise.rid }))
      : effectiveRoutines(savedState, today).flatMap(routine =>
        (routine.ex || []).map(exercise => ({ exercise, routineId: routine.id })))
    if (!planned.length) return { ...result, reply: 'در برنامهٔ امروز حرکتی ثبت نشده است.' }
    const lines = planned.map(({ exercise, routineId }) => {
      const name = exerciseName(exercise)
      const last = lastEntryFor(savedState, exercise.id, routineId)
      if (!last) return `• ${name} · ست کاری ثبت‌شده‌ای در سابقه پیدا نشد.`
      const sets = last.sets.map(set => setLabel(exercise.id, set, last.target, speedUnitOf(savedState)))
      return `• ${name}${last.d ? ` (${fmtDate(last.d, true, true)})` : ''} · ${sets.join('، ')}`
    })
    return { ...result, reply: `آخرین ست‌های کاری حرکات ${entries.length ? 'جلسهٔ فعال' : 'برنامهٔ امروز'} از تاریخچهٔ بیوپاد (واحد وزنه: ${savedState.unit || 'kg'})\n\n${lines.join('\n')}` }
  }

  const lastAssistant = history.at(-1)
  const previousReply = lastAssistant?.role === 'assistant' && (lastAssistant.text || lastAssistant.content)
  if (previousReply === askSwap || (swapRequest.test(text) && (/تعویض|اشغال|دستگاه|حرکت|تمرین|\b(?:swap|substitute)\b/i.test(text) || findExerciseInText(text)))) {
    const catalogue = [...new Map(allExercises(state).reverse().map(ex => [ex.id, ex])).values()].reverse()
    const current = catalogue.find(ex => ex.id === entry?.id)
    const source = namedExercise(text, catalogue) || (currentRequest.test(text)
      ? current || (!active && state && quickSwapContext(state, todayISO()).current?.exercise)
      : null)
    if (!source) return { ...result, reply: askSwap }

    const options = quickSwapAlternatives(state || {}, source)
    if (!options.length) return { ...result, reply: `برای «${nameOf(source)}» گزینهٔ هم‌الگو با تجهیزات متفاوت پیدا نشد. چه تجهیزاتی در دسترس داری؟` }

    return {
      ...result,
      reply: `جایگزین‌های «${nameOf(source)}» با تجهیزات متفاوت\n\n${options.map(ex => `• ${nameOf(ex)} (${t(ex.eq)})`).join('\n')}`,
      exercises: options.map(ex => ({
        id: ex.id, name: nameOf(ex), ex,
        swap: source.id === entry?.id && active?.id ? {
          workoutId: active.id, index, sourceId: source.id,
          ...(entry.occurrenceId ? { occurrenceId: entry.occurrenceId } : {}),
        } : null,
      })),
      action: active ? { label: 'بازگشت به جلسهٔ تمرین', route: '/workout' } : null,
    }
  }

  if (/^تحلیل تمرین امروز[؟?]?$/.test(text)) {
    const sessions = (state?.workouts || []).filter(w => workoutDay(w) === todayISO())
    if (!sessions.length) return { ...result, reply: 'برای امروز هنوز جلسهٔ تکمیل‌شده‌ای ثبت نشده است.' }
    const working = sessions.flatMap(w => w.entries || []).flatMap(e => e.sets || [])
      .filter(set => set.done && !isWarmupRow(set))
    return { ...result, reply: `طبق تاریخچهٔ بیوپاد، امروز ${sessions.length} جلسه و ${working.length} ست کاری تکمیل‌شده ثبت شده است.` }
  }

  if (previousReply === askEstimate || (/\b1RM\b/i.test(text) && /محاسبه|تخمین|رکورد|estimate|calculate/i.test(text))) {
    const catalogue = allExercises(state)
    const selected = namedExercise(text, catalogue) || (text === shortcuts.progressive_overload ? entry : null)
    if (!selected?.id) return { ...result, reply: askEstimate }
    const exercise = catalogue.find(ex => ex.id === selected.id)
    const name = exercise ? nameOf(exercise) : selected.name || selected.id
    const record = state && best1RM(state, selected.id)
    if (!record) return { ...result, reply: `برای «${name}» ست وزنه‌دار کافی برای تخمین 1RM ثبت نشده است.` }
    const unit = state.unit || 'kg'
    return { ...result, reply: `تخمین 1RM «${name}» حدود ${Math.round(record.est * 10) / 10} ${unit} است، بر اساس ${record.r} تکرار با ${record.w} ${unit} در ${record.d}.` }
  }
  if (text === shortcuts.joint_safety) {
    return { ...result, reply: 'درد در کدام مفصل و هنگام کدام حرکت شروع شد؟' }
  }
  if (text === shortcuts.intensity_techniques && !entry?.target?.intensifier?.type) {
    return { ...result, reply: 'برای کدام حرکت و کدام تکنیک شدت، مثلاً دراپ‌ست یا رست‌پاز، راهنما می‌خواهی؟' }
  }
  if (text === shortcuts.warmup_prep) {
    const firstPlanned = state?.routines && effectiveRoutines(state, todayISO()).find(routine => routine.ex?.length)?.ex[0]
    const target = entry?.target ?? firstPlanned
    if (!target || !(Number(target.weight) > 0)) {
      return { ...result, reply: 'برای گرم‌کردن، نام حرکت و وزنهٔ ست کاری آن را بگو.' }
    }
  }
  if (text === shortcuts.post_nutrition && !state?.profile?.weightKg && !state?.bodyweight?.length) {
    return { ...result, reply: 'برای پیشنهاد متناسب با هدفت، وزن فعلی و هدفت از تمرین چیست؟' }
  }
  return null
}
