import { allExercises, normalizeStr } from '@domains/exercises/lib/exercises.js'
import { canonicalMuscle, MUSCLE_NAME, rankOf } from '@domains/exercises/lib/muscles.js'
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
const programGoals = {
  volume: 'اولویتم افزایش حجم عضله است',
  strength: 'اولویتم افزایش قدرت است',
  shorter: 'می‌خوام زمان جلسه‌های تمرینم کمتر بشه',
}
const programGoalLabels = {
  volume: 'افزایش حجم عضله',
  strength: 'افزایش قدرت',
  shorter: 'کوتاه‌تر شدن جلسه‌ها',
}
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
  const plannedMoves = []
  for (const routine of routines) {
    const label = routine.name || routine.id
    const prescribed = routine.ex.filter(movement => Number(movement.sets) > 0)
    for (const movement of prescribed) {
      const muscle = canonicalMuscle(catalogue[movement.id]?.tg)
      if (muscle) {
        plannedMoves.push({ movement, muscle, label })
        load[muscle] = (load[muscle] || 0) + Number(movement.sets)
      }
    }
    const setCount = prescribed.reduce((sum, movement) => sum + Number(movement.sets), 0)
    const logged = routine.ex.filter(movement => lastEntryFor(plan, movement.id, routine.id)?.rid === routine.id)
    lines.push(`• ${label} · ${routine.ex.length} حرکت · ${setCount} ست کاریِ تعیین‌شده · ${logged.length} حرکت با سابقه در همین جلسه`)
    const unspecified = routine.ex.filter(movement => !(Number(movement.sets) > 0))
    if (unspecified.length) improvements.push(`برای ${unspecified.map(name).join('، ')} در «${label}» تعداد ست کاری تعیین کن.`)
    const unlogged = routine.ex.find(movement => !logged.includes(movement))
    if (unlogged) improvements.push(`در اجرای بعدی «${label}»، عملکرد «${name(unlogged)}» را ثبت کن تا برای مقایسهٔ جلسهٔ بعد مبنا داشته باشی.`)
  }

  const worked = rankOf(load).worked
  let priority
  if (worked.length > 1) {
    const [most] = worked
    const least = worked.at(-1)
    if (load[most] >= 2 * load[least]) {
      const donor = plannedMoves.filter(item => item.muscle === most && Number(item.movement.sets) >= 2)
        .sort((a, b) => Number(b.movement.sets) - Number(a.movement.sets))[0]
      const recipient = plannedMoves.find(item => item.muscle === least)
      if (donor && recipient) {
        const from = Number(donor.movement.sets)
        const to = Number(recipient.movement.sets)
        priority = `اگر رشد ${t(MUSCLE_NAME[most] || most)} و ${t(MUSCLE_NAME[least] || least)} برایت اولویت یکسانی دارد، یک جابه‌جایی پیشنهادی این است: «${name(donor.movement)}» در «${donor.label}» از ${from} به ${from - 1} ست و «${name(recipient.movement)}» در «${recipient.label}» از ${to} به ${to + 1} ست. مجموع ست‌های برنامه ثابت می‌ماند.`
      }
    }
  }
  priority ??= improvements.shift()
  if (!priority) {
    const routine = routines[0]
    priority = `در اجرای بعدی «${routine.name || routine.id}»، تکرارهای واقعی «${name(routine.ex[0])}» را کنار هدف ثبت‌شده‌اش بررسی کن تا برای تغییر وزنه مبنا داشته باشی.`
  }
  const followUp = improvements.length ? `\n\n**پیشنهادهای تکمیلی**\n${improvements.map(item => `• ${item}`).join('\n')}` : ''
  return `**پیشنهاد اول برای برنامهٔ فعلی**\n${priority}\n\n**برنامه و سابقهٔ ثبت‌شده در بیوپاد**\n${lines.join('\n')}${followUp}`
}

function currentProgramAnalysisDetails(state, today, reply) {
  const saved = state?.routines || []
  const plan = { ...state, routines: saved }
  const queue = queueOf(plan)
  const ids = new Set([
    ...Object.values(plan.week || {}).flatMap(day => [].concat(day || [])),
    ...(queue?.ids || []),
    ...effectiveRoutines(plan, today).map(routine => routine.id),
  ])
  const routines = saved.filter(routine => ids.has(routine.id) && routine.ex?.length)
  const catalogue = Object.fromEntries(allExercises(plan).map(exercise => [exercise.id, exercise]))
  const movements = routines.flatMap(routine => routine.ex || [])
  const prescribed = movements.filter(movement => Number(movement.sets) > 0)
  const muscleSets = {}
  for (const routine of routines) {
    for (const movement of routine.ex || []) {
      const muscle = canonicalMuscle(catalogue[movement.id]?.tg)
      if (muscle && Number(movement.sets) > 0) muscleSets[muscle] = (muscleSets[muscle] || 0) + Number(movement.sets)
    }
  }
  const firstSection = String(reply || '').match(/\*\*[^\n]+\*\*\s*\n([\s\S]*?)(?:\n\s*\n\*\*|$)/)

  return {
    routineCount: routines.length,
    movementCount: movements.length,
    plannedSets: prescribed.reduce((total, movement) => total + Number(movement.sets), 0),
    prescriptionScore: movements.length ? Math.round(prescribed.length / movements.length * 100) : null,
    recommendation: firstSection?.[1]?.trim() || '',
    detailsText: reply,
    muscleBalance: rankOf(muscleSets).worked.slice(0, 6).map(key => ({
      key,
      label: t(MUSCLE_NAME[key] || key),
      sets: muscleSets[key],
    })),
  }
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

  const selectedGoal = Object.keys(programGoals).find(goal => text === programGoals[goal])
  if (selectedGoal) {
    const currentPlanSummary = analyzeCurrentProgram(state, todayISO())
      .split(/\n\s*\n/)
      .slice(0, 2)
      .join('\n\n')
    const goalGuidance = {
      volume: 'برای افزایش حجم، توزیع ست‌های هفتگی و ثبت جلسه‌های اخیر را بررسی کن. پیشنهاد توزیع ست‌ها بر اساس داده‌های موجود است؛ برای تنظیم دقیق‌تر، وزن و تکرار‌های ثبت‌شده هم لازم است.',
      strength: 'برای افزایش قدرت، روند وزن‌ها و پیشرفت ثبت‌شده در حرکت‌ها مهم است. از گزینه «دفعه‌قبل چقدر زدم؟» استفاده کن تا لاگ‌های وزن و تکرار را مرور کنی.',
      shorter: 'برای کوتاه‌تر شدن جلسه، تعداد حرکت‌ها و ست‌های هر برنامه را در صفحه برنامه مرور کن. مدت واقعی جلسه فقط با ثبت زمان تمرین قابل ارزیابی است.',
    }
    return {
      ...result,
      reply: 'هدف انتخاب‌شده: ' + programGoalLabels[selectedGoal] + '.\n\n' + goalGuidance[selectedGoal] + '\n\n' + currentPlanSummary,
      suggestions: [shortcuts.workout_plan, shortcuts.next_training_day, shortcuts.planned_exercise_history],
      action: { label: 'باز کردن برنامه برای بازبینی', route: '/plan' },
    }
  }

  if (text === shortcuts.current_program_analysis) {
    const reply = analyzeCurrentProgram(state, todayISO())
    return {
      ...result,
      reply,
      analysis: currentProgramAnalysisDetails(state, todayISO(), reply),
      suggestions: Object.values(programGoals),
      action: { label: 'باز کردن برنامه برای بازبینی', route: '/plan' },
    }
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
    const historyItems = planned.map(({ exercise, routineId }) => {
      const name = exerciseName(exercise)
      const last = lastEntryFor(savedState, exercise.id, routineId)
      return {
        id: exercise.id,
        name,
        date: last?.d ? fmtDate(last.d, true, true) : null,
        sets: last?.sets?.map(set => setLabel(exercise.id, set, last.target, speedUnitOf(savedState))) || [],
      }
    })
    const loggedCount = historyItems.filter(item => item.sets.length > 0).length
    const summaryRows = historyItems.map(item =>
      item.sets.length
        ? `• ${item.name} · ${item.sets.join('، ')}`
        : `• ${item.name} · ست کاری ثبت‌شده‌ای در سابقه پیدا نشد.`)
    return {
      ...result,
      reply: `آخرین ست‌های کاری حرکات برنامهٔ امروز\n${summaryRows.join('\n')}`,
      metrics: [
        { label: 'حرکت‌های برنامه', value: String(historyItems.length) },
        { label: 'دارای سابقه', value: String(loggedCount) },
      ],
      workoutHistory: {
        title: 'آخرین ست‌های کاری برنامهٔ امروز',
        subtitle: 'تاریخچهٔ بیوپاد · واحد وزنه: ' + (savedState.unit || 'kg'),
        source: 'منبع: داده‌های ثبت‌شده در BioPad',
        items: historyItems,
        loggedCount,
      },
    }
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
