import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { effectiveRoutines, effectiveRoutineIds } from '../../lib/history/history.js'
import { todayISO, exCount } from '../../lib/i18n/format.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { t, baseLang, getLang, dateLocale, exerciseNameFor } from '../../lib/i18n/i18n.js'
import { glyphOf } from '../../lib/app/glyphs.js'
import { pinState } from '../../lib/sync/queue.js'
import { EXIDX } from '../../lib/exercise/exercises.js'
import { startFlow, dayOverrideSheet, exerciseDetailSheet, logPastWorkoutSheet } from '../../sheets.jsx'
import Icon from '../../components/ui/Icon.jsx'
import CardIcon from '../../components/ui/CardIcon.jsx'

/** Count planned sets for an exercise entry accurately */
const countItemSets = item => {
  if (!item) return 0
  if (Array.isArray(item.sets)) return item.sets.length || 3
  if (typeof item.sets === 'number' && item.sets > 0) return item.sets
  return Number(item.targetSets) || 3
}

/** Estimate workout duration in minutes */
const estimateRoutineDuration = (exercises, restSecDefault = 90) => {
  if (!exercises?.length) return 0
  let totalSec = 0
  exercises.forEach((item, idx) => {
    const sets = countItemSets(item)
    const rest = Number(item.restSec) > 0 ? Number(item.restSec) : restSecDefault
    totalSec += sets * (45 + rest)
    if (idx > 0) totalSec += 60 // transition buffer between exercises
  })
  return Math.max(5, Math.round(totalSec / 60))
}

/** Extract up to 4 distinct targeted muscle labels */
const extractRoutineMuscles = exercises => {
  if (!exercises?.length) return []
  const set = new Set()
  exercises.forEach(item => {
    const def = EXIDX[item?.id]
    if (def?.tg) set.add(t(def.tg))
    else if (item?.bodyPart || def?.bp) set.add(t(item?.bodyPart || def?.bp))
  })
  return Array.from(set).slice(0, 4)
}

/** Map routine glyph / type to a cohesive color tone */
const toneForRoutine = (routine, defaultTone = 'emerald') => {
  if (!routine) return defaultTone
  const glyph = routine.emoji ? glyphOf(routine.emoji) : 'dumbbell'
  if (routine.type === 'warmup' || routine.category === 'warmup' || glyph === 'flame') return 'peach'
  if (routine.type === 'cardio' || routine.category === 'cardio' || ['figureRun', 'bike', 'swim', 'boxing'].includes(glyph)) return 'cyan'
  const n = (routine.name || '').toLowerCase()
  if (n.includes('فشاری') || n.includes('push') || n.includes('chest') || n.includes('سینه') || glyph === 'arm') return 'blue'
  if (n.includes('کششی') || n.includes('pull') || n.includes('back') || n.includes('پشت') || glyph === 'pullup') return 'peach'
  if (n.includes('پا') || n.includes('leg') || n.includes('squat') || glyph === 'legs') return 'mint'
  if (glyph === 'kettlebell' || glyph === 'barbell') return 'indigo'
  return defaultTone
}

export default function StartChooser() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const today = new Date()

  const [previewTodayOpen, setPreviewTodayOpen] = useState(false)
  const [previewRoutineId, setPreviewRoutineId] = useState(null)

  const todayIds = useMemo(() => effectiveRoutineIds(S, todayISO()), [S])
  const todayRoutines = useMemo(() => effectiveRoutines(S, todayISO()), [S])
  const todayName = useMemo(() => todayRoutines.map(r => r.name).join(' + '), [todayRoutines])
  const todayOvr = Boolean(S?.dayPlan?.[todayISO()] !== undefined && pinState(S, S?.dayPlan?.[todayISO()]) !== 'done')

  const idSet = useMemo(() => new Set(todayIds), [todayIds])
  const others = useMemo(() => (S?.routines || []).filter(r => !idSet.has(r.id) && (r.ex?.length || 0) > 0), [S?.routines, idSet])

  // Aggregate metrics for today's routine(s)
  const todayExercises = useMemo(() => todayRoutines.flatMap(r => r.ex || []), [todayRoutines])
  const todaySetsCount = useMemo(() => todayExercises.reduce((sum, e) => sum + countItemSets(e), 0), [todayExercises])
  const todayDurationMinutes = useMemo(() => estimateRoutineDuration(todayExercises, S?.restSec || 90), [todayExercises, S?.restSec])
  const todayMuscles = useMemo(() => extractRoutineMuscles(todayExercises), [todayExercises])
  const todayTone = useMemo(() => toneForRoutine(todayRoutines[0], 'emerald'), [todayRoutines])
  const todayGlyph = useMemo(() => todayRoutines[0]?.emoji ? glyphOf(todayRoutines[0].emoji) : 'dumbbell', [todayRoutines])

  return (
    <div className="narrow pb-8">
      {/* 1. Header with Localized Date Pill & Page Title */}
      <header className="mb-4 mt-2">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
            <Icon name="calendar" style={{ fontSize: 11 }} className="text-emerald-500" />
            <span>
              {today.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </span>
          {todayRoutines.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{isFa ? 'روز تمرین' : t('Training Day')}</span>
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-[26px] font-black text-[var(--label)] m-0 tracking-tight leading-tight">
          {t('Start workout')}
        </h1>
      </header>

      {/* 2. Today's Plan Hero Card */}
      {todayRoutines.length > 0 ? (
        <section className="card p-4 sm:p-5 mb-5 rounded-3xl bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] border border-emerald-500/25 dark:border-emerald-400/20 shadow-xs relative overflow-hidden text-start">
          {/* Card Top Header: Routine Icon, Status Pill & Reschedule Action */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name={todayGlyph} tone={todayTone} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{isFa ? 'برنامه امروز شما' : t("Today's plan")}</span>
                  </span>
                  {todayOvr && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                      <Icon name="shuffle" style={{ fontSize: 10 }} />
                      <span>{isFa ? 'جابجا شده' : t('rescheduled')}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Change/Swap Routine for Today Button */}
            <button
              type="button"
              onClick={() => dayOverrideSheet(todayISO())}
              className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[var(--label-2)] hover:text-[var(--label)] text-xs font-semibold transition-all active:scale-95 cursor-pointer shadow-2xs"
              title={isFa ? 'تغییر برنامه امروز' : t('Edit')}
              aria-label={isFa ? 'تغییر برنامه امروز' : t('Edit')}
            >
              <Icon name="calendar" style={{ fontSize: 12 }} />
              <span className="text-[11px] font-bold">{isFa ? 'تغییر' : t('Edit')}</span>
            </button>
          </div>

          {/* Routine Title */}
          <h2 className="text-lg sm:text-[20px] font-black text-[var(--label)] m-0 mb-3 tracking-tight leading-snug line-clamp-2">
            {todayName}
          </h2>

          {/* 3-Column Glance Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 mb-3 shadow-2xs">
            <div className="flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
                <Icon name="dumbbell" style={{ fontSize: 11 }} className="text-indigo-500" />
                <span>{isFa ? 'حرکات' : t('Exercises')}</span>
              </span>
              <span className="text-[13px] sm:text-sm font-black text-[var(--label)] tabular-nums">
                {isFa ? `${toPersianDigits(todayExercises.length)} حرکت` : `${todayExercises.length} ex`}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center text-center border-x border-black/5 dark:border-white/5">
              <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
                <Icon name="flame" style={{ fontSize: 11 }} className="text-amber-500" />
                <span>{isFa ? 'ست‌های هدف' : t('Sets')}</span>
              </span>
              <span className="text-[13px] sm:text-sm font-black text-[var(--label)] tabular-nums">
                {isFa ? `${toPersianDigits(todaySetsCount)} ست` : `${todaySetsCount} sets`}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
                <Icon name="clock" style={{ fontSize: 11 }} className="text-blue-500" />
                <span>{isFa ? 'مدت تخمینی' : t('Est. Time')}</span>
              </span>
              <span className="text-[13px] sm:text-sm font-black text-blue-600 dark:text-blue-400 tabular-nums">
                {isFa ? `~${toPersianDigits(todayDurationMinutes)} دقیقه` : `~${todayDurationMinutes}m`}
              </span>
            </div>
          </div>

          {/* Target Muscles Chips */}
          {todayMuscles.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap mb-3.5">
              <span className="text-[11px] font-bold text-[var(--label-3)] me-0.5">
                {isFa ? 'عضلات هدف:' : t('Muscles:')}
              </span>
              {todayMuscles.map(m => (
                <span
                  key={m}
                  className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[11px] font-bold text-[var(--label-2)] border border-black/4 dark:border-white/5"
                >
                  {m}
                </span>
              ))}
            </div>
          )}

          {/* Expandable Exercise Preview Accordion */}
          {todayExercises.length > 0 && (
            <div className="mb-3.5">
              <button
                type="button"
                onClick={() => setPreviewTodayOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label)] transition-colors text-xs font-bold cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Icon name="list" style={{ fontSize: 13 }} className="text-emerald-500" />
                  <span>
                    {isFa
                      ? `مشاهده حرکات و ست‌ها (${toPersianDigits(todayExercises.length)})`
                      : `${t('Exercises & Sets')} (${todayExercises.length})`}
                  </span>
                </span>
                <Icon
                  name={previewTodayOpen ? 'chevronUp' : 'chevronDown'}
                  style={{ fontSize: 12 }}
                  className="text-[var(--label-3)]"
                />
              </button>

              {previewTodayOpen && (
                <div className="mt-2 divide-y divide-black/5 dark:divide-white/5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 overflow-hidden">
                  {todayExercises.map((item, idx) => {
                    const ex = EXIDX[item?.id] || (item?.id ? { id: item.id, n: item.name || item.id, bp: item.bodyPart || 'other' } : null)
                    const sets = countItemSets(item)
                    const name = ex ? exerciseNameFor(ex) : item.name || item.id
                    return (
                      <div
                        key={item.id + '-' + idx}
                        onClick={() => ex && exerciseDetailSheet(ex)}
                        className="p-2.5 flex items-center justify-between gap-2.5 hover:bg-[var(--surface-2)] transition-colors cursor-pointer text-start"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-[var(--surface-2)] text-[10px] font-black text-[var(--label-2)] flex items-center justify-center shrink-0 tabular-nums">
                            {isFa ? toPersianDigits(idx + 1) : idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[var(--label)] truncate leading-tight">
                              {name}
                            </div>
                            <div className="text-[10.5px] text-[var(--label-3)] truncate mt-0.5">
                              {ex?.tg ? t(ex.tg) : ex?.bp ? t(ex.bp) : ''}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          <span className="text-[11px] font-bold text-[var(--label-2)] bg-[var(--surface-2)] px-2 py-0.5 rounded-md tabular-nums">
                            {isFa ? `${toPersianDigits(sets)} ست` : `${sets} sets`}
                          </span>
                          <Icon name="chevronLeft" style={{ fontSize: 11 }} className="text-[var(--label-3)]" />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Primary High-Contrast Start CTA Button */}
          <button
            type="button"
            onClick={() => startFlow(todayIds)}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[var(--ink-primary,#0a090a)] dark:bg-white text-white dark:text-black font-black text-[15px] shadow-md hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-white/15 dark:bg-black/10 flex items-center justify-center shrink-0">
                <Icon name="play" style={{ fontSize: 13 }} />
              </span>
              <span>{isFa ? 'شروع تمرین امروز' : t('Start Workout')}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-white/80 dark:text-black/80 tabular-nums">
              <span>{isFa ? `~${toPersianDigits(todayDurationMinutes)} دقیقه` : `~${todayDurationMinutes}m`}</span>
              <span>·</span>
              <span>{isFa ? `${toPersianDigits(todayExercises.length)} حرکت` : `${todayExercises.length} ex`}</span>
            </div>
          </button>
        </section>
      ) : (
        /* Rest Day Serene Hero Card */
        <section className="card p-5 mb-5 rounded-3xl bg-gradient-to-br from-slate-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] border border-slate-500/20 shadow-xs relative overflow-hidden text-start">
          <div className="flex items-start gap-3 mb-3">
            <CardIcon name="batteryCharging" tone="slate" size="md" />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/20 mb-1">
                <Icon name="batteryCharging" style={{ fontSize: 10 }} />
                <span>{isFa ? 'روز استراحت و ریکاوری' : t('Rest day')}</span>
              </span>
              <h2 className="text-lg font-black text-[var(--label)] m-0 leading-tight">
                {isFa ? 'امروز روز بازیابی عضلات است' : t('Today is Rest & Recovery')}
              </h2>
            </div>
          </div>

          <p className="text-xs text-[var(--label-2)] leading-relaxed m-0 mb-4">
            {isFa
              ? 'عضلات شما در زمان استراحت بازسازی شده و رشد می‌کنند. می‌توانید استراحت کنید، یا در صورت تمایل برنامه‌ای دیگر را برای امروز برگزینید.'
              : t('rest day, but no one’s stopping you')}
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => dayOverrideSheet(todayISO())}
              className="flex-1 min-w-[140px] flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[var(--label)] text-xs font-bold transition-all active:scale-98 cursor-pointer shadow-2xs"
            >
              <Icon name="calendar" style={{ fontSize: 13 }} className="text-slate-500" />
              <span>{isFa ? 'انتخاب روتین برای امروز' : t('Schedule a routine')}</span>
            </button>
            <button
              type="button"
              onClick={() => startFlow([])}
              className="flex-1 min-w-[140px] flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-bold transition-all active:scale-98 cursor-pointer shadow-2xs"
            >
              <Icon name="shuffle" style={{ fontSize: 13 }} />
              <span>{isFa ? 'تمرین آزاد و بدون برنامه' : t('Freestyle workout')}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. Other Routines Section */}
      {others.length > 0 && (
        <section className="mb-5">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-[var(--label)] m-0">
                {isFa ? 'سایر برنامه‌ها و روتین‌ها' : t('Other routines')}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[var(--surface-2)] text-[var(--label-3)] border border-black/4 dark:border-white/4 tabular-nums">
                {isFa ? `${toPersianDigits(others.length)} روتین` : `${others.length} routines`}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {others.map(r => {
              const rGlyph = r.emoji ? glyphOf(r.emoji) : 'dumbbell'
              const rTone = toneForRoutine(r, 'indigo')
              const rExercises = r.ex || []
              const rSets = rExercises.reduce((sum, e) => sum + countItemSets(e), 0)
              const rDuration = estimateRoutineDuration(rExercises, S?.restSec || 90)
              const rMuscles = extractRoutineMuscles(rExercises)
              const isPreviewOpen = previewRoutineId === r.id

              return (
                <div
                  key={r.id}
                  className="rounded-2xl p-3.5 bg-[var(--surface-1)] hover:bg-[var(--surface-2)]/70 border border-black/6 dark:border-white/6 shadow-2xs transition-all text-start"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="shrink-0 mt-0.5">
                        <CardIcon name={rGlyph} tone={rTone} size="sm" />
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-[13.5px] sm:text-sm font-black text-[var(--label)] m-0 leading-snug truncate">
                          {r.name}
                        </h4>

                        {/* Metadata Row: Exercises · Sets · Duration */}
                        <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-3)] mt-1 tabular-nums font-semibold flex-wrap">
                          <span>{isFa ? `${toPersianDigits(rExercises.length)} حرکت` : `${rExercises.length} ex`}</span>
                          <span>·</span>
                          <span>{isFa ? `${toPersianDigits(rSets)} ست` : `${rSets} sets`}</span>
                          <span>·</span>
                          <span className="text-blue-600 dark:text-blue-400">
                            {isFa ? `~${toPersianDigits(rDuration)} دقیقه` : `~${rDuration}m`}
                          </span>
                        </div>

                        {/* Muscle tags */}
                        {rMuscles.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap mt-2">
                            {rMuscles.map(m => (
                              <span
                                key={m}
                                className="px-1.5 py-0.2 rounded-md bg-[var(--surface-2)] text-[10px] font-bold text-[var(--label-2)]"
                              >
                                {m}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions: Preview & Start */}
                    <div className="shrink-0 flex items-center gap-1.5">
                      {rExercises.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setPreviewRoutineId(prev => (prev === r.id ? null : r.id))}
                          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center transition-all cursor-pointer"
                          title={isFa ? 'پیش‌نمایش حرکات' : t('Preview')}
                          aria-label={isFa ? 'پیش‌نمایش حرکات' : t('Preview')}
                        >
                          <Icon name={isPreviewOpen ? 'chevronUp' : 'list'} style={{ fontSize: 12 }} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => startFlow([r.id])}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-2xs active:scale-95 transition-all cursor-pointer"
                      >
                        <Icon name="play" style={{ fontSize: 10 }} />
                        <span>{isFa ? 'شروع' : t('Start')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Mini Preview for this Routine */}
                  {isPreviewOpen && rExercises.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 space-y-1">
                      {rExercises.map((item, idx) => {
                        const ex = EXIDX[item?.id] || (item?.id ? { id: item.id, n: item.name || item.id, bp: item.bodyPart || 'other' } : null)
                        const sets = countItemSets(item)
                        const name = ex ? exerciseNameFor(ex) : item.name || item.id
                        return (
                          <div
                            key={item.id + '-' + idx}
                            onClick={() => ex && exerciseDetailSheet(ex)}
                            className="p-1.5 px-2 rounded-lg hover:bg-[var(--surface-2)] flex items-center justify-between text-xs cursor-pointer"
                          >
                            <span className="truncate text-[var(--label)] font-semibold">
                              <span className="text-[var(--label-3)] me-1.5 tabular-nums">
                                {isFa ? `${toPersianDigits(idx + 1)}.` : `${idx + 1}.`}
                              </span>
                              {name}
                            </span>
                            <span className="text-[10.5px] text-[var(--label-2)] font-bold shrink-0 tabular-nums">
                              {isFa ? `${toPersianDigits(sets)} ست` : `${sets} sets`}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* 4. Freestyle Workout Card Banner */}
      <section className="mb-4">
        <div className="rounded-2xl p-4 bg-gradient-to-r from-sky-500/10 via-[var(--surface-2)] to-indigo-500/10 border border-sky-500/20 dark:border-sky-400/20 shadow-2xs flex items-center justify-between gap-3 text-start">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
              <Icon name="shuffle" style={{ fontSize: 16 }} />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs sm:text-[13.5px] font-black text-[var(--label)] m-0 leading-snug">
                {isFa ? 'تمرین آزاد (بدون برنامه)' : t('Freestyle workout (pick as you go)')}
              </h4>
              <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5 truncate">
                {isFa ? 'حرکات را حین تمرین آزادانه انتخاب و ثبت کنید' : t('Log sets on the fly without a set routine')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => startFlow([])}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-sky-500/30 text-sky-600 dark:text-sky-400 font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-2xs"
          >
            <Icon name="play" style={{ fontSize: 10 }} />
            <span>{isFa ? 'شروع آزاد' : t('Start')}</span>
          </button>
        </div>
      </section>

      {/* 5. Past Workout Backfill Banner */}
      <section className="mb-4">
        <div className="rounded-2xl p-4 bg-gradient-to-r from-amber-500/10 via-[var(--surface-2)] to-rose-500/10 border border-amber-500/20 dark:border-amber-400/20 shadow-2xs flex items-center justify-between gap-3 text-start">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Icon name="history" style={{ fontSize: 16 }} />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs sm:text-[13.5px] font-black text-[var(--label)] m-0 leading-snug">
                {isFa ? 'ثبت دستی جلسه تمرینی روزهای گذشته' : t('Log a past workout')}
              </h4>
              <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5 truncate">
                {isFa ? 'جلسات قبلی یا جامانده را با تاریخ دلخواه ثبت و ادیت نمایید' : t('Backfill or edit missed workouts from earlier days')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => logPastWorkoutSheet()}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-2xs"
          >
            <Icon name="plusCircle" style={{ fontSize: 12 }} />
            <span>{isFa ? 'ثبت دستی' : t('Log past')}</span>
          </button>
        </div>
      </section>

      {/* 5. Empty State: When no routines built yet */}
      {(!S?.routines || S.routines.length === 0) && (
        <section className="rounded-2xl p-6 bg-[var(--surface-1)] border border-black/6 dark:border-white/6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto mb-3">
            <Icon name="dumbbell" style={{ fontSize: 22 }} />
          </div>
          <h4 className="text-sm font-black text-[var(--label)] mb-1">
            {isFa ? 'هنوز برنامه‌ای نساخته‌اید' : t('Build a plan first')}
          </h4>
          <p className="text-xs text-[var(--label-2)] mb-4 max-w-xs mx-auto leading-relaxed">
            {isFa
              ? 'برای ساماندهی تمرینات، حرکات و ست‌های هدف، یک برنامه تمرینی اختصاصی بسازید.'
              : t('Create routines to schedule workouts on specific days')}
          </p>
          <button
            type="button"
            onClick={() => nav('/plan')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-2xs"
          >
            {isFa ? 'ساخت اولین برنامه تمرینی' : t('Build a plan first')}
          </button>
        </section>
      )}
    </div>
  )
}
