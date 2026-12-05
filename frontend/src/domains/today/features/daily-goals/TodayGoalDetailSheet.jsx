import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO, fmtDate, fmtNum, isoOf, startOfWeek, weekStartOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import {
  calculateDailyHabitsProgress,
  calculateGoalProgress,
  calculate1RMProgress,
  calculateMeasurementProgress,
  GOAL_TYPES,
} from '@domains/goals/lib/goals-model.js'
import { calculateGoalETA, calculateCaloricPace, MILESTONE_PHASES } from '@domains/goals/lib/sports-science.js'
import { withWaterLogged } from '@domains/nutrition/lib/hydration/hydration-model.js'
import { best1RM, formulaOf } from '@domains/workout/lib/progression/onerm.js'
import { latestMeasurement, toMeasurementDisplay } from '@domains/workout/lib/history/measurements.js'
import { goalHubSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const CARD = 'rounded-2xl p-3.5 bg-[var(--surface-sunken)] border border-blue-500/10 dark:border-blue-400/10'
const TILE = 'rounded-xl bg-[var(--surface-1)]/70 dark:bg-black/20 border border-blue-500/10 dark:border-blue-400/10'

function SectionHeader({ icon, title, subtitle, aside, tone = 'blue', onEdit, editLabel = '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0627\u0647\u062f\u0627\u0641' }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <CardIcon name={icon} tone={tone} size="sm" />
        <div className="min-w-0">
          <span className="block text-sm font-bold text-[var(--label)] truncate">{title}</span>
          {subtitle ? (
            <span className="block text-[11px] text-[var(--label-3)] mt-0.5 leading-snug line-clamp-2">{subtitle}</span>
          ) : null}
        </div>
      </div>
      {aside}
      {onEdit ? <GoalEditButton label={editLabel} onClick={onEdit} /> : null}
    </div>
  )
}

function GoalEditButton({ label, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-8 shrink-0 place-items-center rounded-lg text-blue-700 transition-colors hover:bg-blue-500/10 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300">
      <Icon name="pencil" size={14} />
    </button>
  )
}

function WeightStat({ label, value, highlight = false }) {
  return (
    <div className="px-1.5 text-center">
      <div className="text-[10px] font-medium text-[var(--label-3)]">{label}</div>
      <div
        className={`mt-0.5 text-sm font-black tabular-nums leading-tight ${
          highlight ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--label)]'
        }`}
      >
        {value != null ? toPersianDigits(fmtNum(value)) : '—'}
        <span className="text-[9px] font-bold text-[var(--label-3)]"> کگ</span>
      </div>
    </div>
  )
}

export default function TodayGoalDetailSheet({ close }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const today = todayISO()

  const [newHabitLabel, setNewHabitLabel] = useState('')
  const [showAddHabit, setShowAddHabit] = useState(false)

  const fa = v => toPersianDigits(v)

  // calculateGoalProgress reads bodyweight directly, so keep the shape safe for partial states
  const safeS = useMemo(() => {
    const base = S || {}
    return Array.isArray(base.bodyweight) ? base : { ...base, bodyweight: [] }
  }, [S])

  const goals = S?.goals || {}
  const habits = goals.habits || {}

  const dailyProgress = useMemo(() => calculateDailyHabitsProgress(safeS, today), [safeS, today])
  const { totalScorePct, doneCount, totalCount, pillars, isRestDay, currentWaterMl, targetWaterMl, waterPct } = dailyProgress
  const allDone = totalCount > 0 && doneCount === totalCount
  const nextStep = pillars.find(p => !p.done) || null
  // Water and custom habits get their own cards below
  const missions = pillars.filter(p => !p.isCustom && p.id !== 'water')

  const goal = useMemo(() => calculateGoalProgress(safeS), [safeS])
  const goalTypeId = goals.type || S?.profile?.goal || goal.goalType || 'fat_loss'
  const typeMeta = GOAL_TYPES.find(g => g.id === goalTypeId) || GOAL_TYPES[0]
  const milestones = Array.isArray(goal.milestones) ? goal.milestones : []
  const activeId = goal.activeMilestone?.id
  const reachedCount = milestones.filter(m => m.reached).length
  const activePhase = milestones.length
    ? MILESTONE_PHASES[Math.min(Math.max(0, milestones.findIndex(m => m.id === activeId)), MILESTONE_PHASES.length - 1)]
    : null
  const eta = goal.hasGoal ? calculateGoalETA(goal.curW, goal.targetW, goal.weeklyPaceKg) : null
  const paceScience = goal.hasGoal ? calculateCaloricPace(goal.weeklyPaceKg, goal.isLoss) : null

  const unit = S?.unit === 'lb' ? 'lb' : 'کیلوگرم'

  // Daily targets exactly as saved from the goal editor
  const dailyTargets = useMemo(() => {
    const calGoals = S?.calories?.goals || {}
    const nutritionTargets = S?.nutrition?.targets || {}
    const sleepMinutes = Number(goals.recovery?.targetSleepMinutes) || 0
    return {
      protein:
        Number(habits.dailyProteinG) ||
        Number(calGoals.proteinGrams) ||
        Number(nutritionTargets.proteinGrams) ||
        0,
      calories:
        Number(habits.dailyCalories) ||
        Number(calGoals.targetKcal) ||
        Number(nutritionTargets.calories) ||
        0,
      sleep: Number(habits.dailySleepHours) || (sleepMinutes ? Math.round((sleepMinutes / 60) * 10) / 10 : 0),
      targetBedTime: goals.recovery?.targetBedTime || '23:30',
      targetWakeTime: goals.recovery?.targetWakeTime || '07:30',
      maxCaffeineMg: Number(goals.recovery?.maxCaffeineMg) || 0,
      caffeineCutoffHours: Number(goals.recovery?.caffeineCutoffHoursBeforeSleep) || 0,
      workoutDays: Number(habits.workoutDaysPerWeek) || Number(S?.profile?.workoutDaysPerWeek) || 0,
    }
  }, [S, goals, habits])

  // Sessions logged inside the current (week-start aware) week
  const weekly = useMemo(() => {
    const weekStart = isoOf(startOfWeek(today, weekStartOf(safeS)))
    const days = new Set()
    ;(Array.isArray(S?.workouts) ? S.workouts : []).forEach(w => {
      const d = w?.d || w?.date
      if (d && d >= weekStart && d <= today) days.add(d)
    })
    const done = days.size
    const target = dailyTargets.workoutDays
    return { done, target, pct: target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0 }
  }, [S, safeS, today, dailyTargets.workoutDays])

  const strengthTargets = useMemo(() => {
    const saved = goals.performance?.target1RM || {}
    const formula = formulaOf(safeS)
    const fallback = [
      { id: 'bench_press', label: 'پرس سینه', icon: 'dumbbell', exId: '0025' },
      { id: 'squat', label: 'اسکوات', icon: 'figureStrength', exId: '0043' },
      { id: 'deadlift', label: 'ددلیفت', icon: 'barbell', exId: '0032' },
      { id: 'overhead_press', label: 'پرس سرشانه', icon: 'shield', exId: '0041' },
    ]
    // The user's own list wins (custom lifts included); the four main lifts are only a prefill.
    const entries = Object.keys(saved).length
      ? Object.entries(saved).map(([key, info]) => ({
          id: key,
          label: info?.labelFa || key,
          icon: info?.icon || 'dumbbell',
          exId: info?.exerciseId || null,
          targetKg: Number(info?.targetKg) || 0,
        }))
      : fallback

    return entries
      .map(item => {
        const targetKg = Number(item.targetKg) || 0
        const currentBest = best1RM(safeS, item.exId, formula)
        const currentKg = currentBest?.est ? Math.round(currentBest.est * 10) / 10 : 0
        return {
          ...item,
          targetKg,
          currentKg,
          progress: calculate1RMProgress(currentKg, targetKg),
        }
      })
      .filter(t => t.targetKg > 0)
  }, [goals, safeS])

  const measurementItems = useMemo(() => {
    const targets = goals.measurements?.targets || {}
    const targetBfp = Number(goals.measurements?.targetBfp) || 0
    const cmUnit = S?.unit === 'lb' ? 'in' : 'cm'
    const latestRaw = key => latestMeasurement(safeS, key)?.value ?? null
    const latestDisplay = key => {
      const v = latestRaw(key)
      return v == null ? null : toMeasurementDisplay(v, S?.unit)
    }

    return [
      { key: 'waist', label: 'دور کمر', target: Number(targets.waist) || 0, cur: latestDisplay('waist'), isLoss: true, unit: cmUnit },
      { key: 'abdomen', label: '\u0634\u06a9\u0645', target: Number(targets.abdomen) || 0, cur: latestDisplay('abdomen'), isLoss: true, unit: cmUnit },
      { key: 'hips', label: '\u0628\u0627\u0633\u0646', target: Number(targets.hips) || 0, cur: latestDisplay('hips'), isLoss: true, unit: cmUnit },
      { key: 'chest', label: 'دور سینه', target: Number(targets.chest) || 0, cur: latestDisplay('chest') ?? latestDisplay('shoulders'), isLoss: false, unit: cmUnit },
      { key: 'upperArmRight', label: 'دور بازو', target: Number(targets.upperArmRight) || 0, cur: latestDisplay('upperArmRight') ?? latestDisplay('upperArmLeft'), isLoss: false, unit: cmUnit },
      { key: 'thighRight', label: 'دور ران', target: Number(targets.thighRight) || 0, cur: latestDisplay('thighRight') ?? latestDisplay('thighLeft'), isLoss: false, unit: cmUnit },
      { key: 'bodyFat', label: 'درصد چربی', target: targetBfp, cur: latestRaw('bodyFat'), isLoss: true, unit: '٪' },
    ]
      .filter(it => it.target > 0)
      .map(it => ({ ...it, res: calculateMeasurementProgress(it.cur, it.target, it.isLoss) }))
  }, [goals, safeS, S?.unit])

  const persianDate = useMemo(() => {
    try {
      const p = getPersianDate(new Date())
      return `${p.weekdayName} ${toPersianDigits(p.day)} ${p.monthName}`
    } catch {
      return 'امروز'
    }
  }, [])

  const openEditor = (initialTab = 'macro') => {
    close?.()
    goalHubSheet({ initialTab })
  }

  // Keep the long-form goal details easy to scan: users can jump straight to
  // the part they came to review instead of hunting through every section.
  const goalSections = [
    { id: 'today-goal-daily', label: '\u0627\u0645\u0631\u0648\u0632', icon: 'target', available: true },
    { id: 'today-goal-plan', label: '\u0628\u0631\u0646\u0627\u0645\u0647', icon: 'calendar', available: true },
    { id: 'today-goal-milestones', label: '\u0645\u0631\u0627\u062d\u0644', icon: 'flag', available: milestones.length > 0 },
    { id: 'today-goal-strength', label: '\u0642\u062f\u0631\u062a\u06cc', icon: 'bolt', available: strengthTargets.length > 0 },
    { id: 'today-goal-measurements', label: '\u0627\u0646\u062f\u0627\u0632\u0647\u200c\u0647\u0627', icon: 'ruler', available: measurementItems.length > 0 },
    { id: 'today-goal-water', label: '\u0622\u0628', icon: 'droplet', available: true },
    { id: 'today-goal-habits', label: '\u0639\u0627\u062f\u062a\u200c\u0647\u0627', icon: 'sparkles', available: true },
  ].filter(section => section.available)

  const jumpToGoalSection = id => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Quick add water (+250ml or +500ml)
  const handleAddWater = (amount, label) => {
    if (typeof update !== 'function') return
    update(draft => {
      const next = withWaterLogged(draft, today, amount, amount === 250 ? 'glass' : 'bottle_sm')
      draft.hydration = next.hydration
      if (next.calories) {
        draft.calories = next.calories
      }
    }, false)

    if (typeof toast === 'function') {
      toast(`+${toPersianDigits(amount)} میلی‌لیتر آب ثبت شد (${label})`)
    }
  }

  // Toggle custom habit
  const handleToggleHabit = habitId => {
    if (typeof update !== 'function') return
    update(draft => {
      if (!draft.goals) draft.goals = {}
      if (!draft.goals.customHabitLogs) draft.goals.customHabitLogs = {}
      if (!draft.goals.customHabitLogs[today]) draft.goals.customHabitLogs[today] = {}

      const currentVal = Boolean(draft.goals.customHabitLogs[today][habitId])
      draft.goals.customHabitLogs[today][habitId] = !currentVal
    }, false)
  }

  // Add custom habit
  const handleCreateHabit = e => {
    e.preventDefault()
    const trimmed = newHabitLabel.trim()
    if (!trimmed || typeof update !== 'function') return

    update(draft => {
      if (!draft.goals) draft.goals = {}
      if (!draft.goals.habits) draft.goals.habits = {}
      if (!Array.isArray(draft.goals.habits.custom)) {
        draft.goals.habits.custom = []
      }
      draft.goals.habits.custom.push({
        id: `custom_${Date.now()}`,
        labelFa: trimmed,
        icon: 'sparkles',
        color: '#3B82F6',
      })
    }, false)

    setNewHabitLabel('')
    setShowAddHabit(false)
    if (typeof toast === 'function') {
      toast(`عادت جدید «${trimmed}» افزوده شد`)
    }
  }

  // Remove custom habit
  const handleRemoveHabit = (habitId, label) => {
    if (typeof update !== 'function') return
    update(draft => {
      if (Array.isArray(draft.goals?.habits?.custom)) {
        draft.goals.habits.custom = draft.goals.habits.custom.filter(h => h.id !== habitId)
      }
    }, false)
    if (typeof toast === 'function') {
      toast(`عادت «${label}» حذف شد`)
    }
  }

  // SVG Ring geometry
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (totalScorePct / 100) * circumference

  return (
    <div
      role="dialog"
      aria-modal="true"
      dir="rtl"
      className="relative flex flex-col max-h-[min(calc(90dvh-64px),calc(100dvh-var(--sat,0px)-var(--sab,0px)-72px))] text-start overflow-hidden text-[var(--label)]"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 pt-1 pb-3 border-b border-black/5 dark:border-white/10 relative z-10">
        <div className="flex items-center gap-3 min-w-0">
      <CardIcon name="trophy" tone="blue" size="md" />
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[var(--label)] leading-tight truncate">
              جزئیات تعهد و اهداف روزانه
            </h2>
            <p className="text-[11px] text-[var(--label-3)] mt-0.5">{persianDate}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.05] dark:bg-white/[0.08] text-[var(--label-2)] hover:text-[var(--label)] transition-colors shrink-0 active:scale-95"
        >
          <Icon name="x" size={18} />
        </button>
      </div>

      <nav aria-label="\u062f\u0633\u062a\u0631\u0633\u06cc \u0633\u0631\u06cc\u0639 \u0628\u0647 \u0628\u062e\u0634\u200c\u0647\u0627\u06cc \u0647\u062f\u0641" className="-mx-1 flex shrink-0 gap-1.5 overflow-x-auto px-1 py-2 no-scrollbar">
        {goalSections.map(section => (
          <button
            key={section.id}
            type="button"
            onClick={() => jumpToGoalSection(section.id)}
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-blue-500/15 bg-blue-500/[0.06] px-3 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            <Icon name={section.icon} size={13} />
            {section.label}
          </button>
        ))}
      </nav>

      {/* Scrollable Content */}
      <div className="overflow-y-auto overflow-x-hidden flex-1 py-3 space-y-3 no-scrollbar relative z-10">
        {/* 1. Overall goal overview */}
        {goal.hasGoal ? (
          <div
            className="rounded-2xl p-3.5 bg-gradient-to-br from-blue-500/[0.10] via-blue-500/[0.05] to-transparent border border-blue-500/20"
          >
            <SectionHeader
              icon={typeMeta.icon}
              title={typeMeta.labelFa}
              onEdit={() => openEditor('macro')}
              subtitle={typeMeta.descFa}
              aside={
                <span
                  className={`shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full tabular-nums ${
                    goal.reached
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  {goal.reached ? 'هدف محقق شد ✓' : `${fa(goal.progressPct)}٪ پیشرفت`}
                </span>
              }
            />

            <div className={`mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-black/[0.06] dark:divide-white/10 ${TILE} py-2`}>
              <WeightStat label="شروع" value={goal.startW} />
              <WeightStat label="فعلی" value={goal.curW} highlight />
              <WeightStat label="هدف" value={goal.targetW} />
            </div>

            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[10px] text-[var(--label-3)] mb-1">
                <span>مسیر پیشرفت</span>
                <span className="font-bold text-[var(--label-2)] tabular-nums">
                  {goal.reached ? '۱۰۰٪' : `${fa(goal.deltaToTarget)} کگ تا هدف`}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.07] dark:bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.max(0, goal.progressPct))}%` }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className={`h-full rounded-full ${goal.reached ? 'bg-emerald-500' : 'bg-gradient-to-l from-blue-500 to-blue-700'}`}
                />
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className={`${TILE} px-2.5 py-2`}>
                <div className="flex items-center gap-1 text-[10px] text-[var(--label-3)]">
                  <Icon name="calendar" size={11} />
                  زمان تخمینی
                </div>
                <div className="text-xs font-black text-[var(--label)] mt-0.5 tabular-nums">
                  {goal.reached ? 'رسیدید' : eta?.weeks > 0 ? `${fa(eta.weeks)} هفته` : '—'}
                </div>
                {!goal.reached && (goals.targetDate || eta?.targetDateFa) ? (
                  <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                    {goals.targetDate ? '\u0645\u0647\u0644\u062a \u0647\u062f\u0641' : '\u067e\u06cc\u0634\u200c\u0628\u06cc\u0646\u06cc'}: {goals.targetDate ? fmtDate(goals.targetDate, true) : eta.targetDateFa}
                  </div>
                ) : null}
              </div>

              <div className={`${TILE} px-2.5 py-2`}>
                <div className="flex items-center gap-1 text-[10px] text-[var(--label-3)]">
                  <Icon name={goal.isLoss ? 'trendingDown' : 'trendingUp'} size={11} />
                  سرعت برنامه
                </div>
                <div className="text-xs font-black text-[var(--label)] mt-0.5 tabular-nums">
                  {fa(fmtNum(goal.weeklyPaceKg || 0.5))} کگ در هفته
                </div>
                {paceScience?.label ? (
                  <div className="text-[10px] text-[var(--label-3)] mt-0.5 leading-tight">{paceScience.label}</div>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div
            className="rounded-2xl p-3.5 border border-dashed border-blue-500/30 bg-blue-500/[0.04] flex items-start gap-2.5"
          >
            <CardIcon name="target" tone="blue" size="sm" />
            <div className="min-w-0">
              <div className="text-sm font-black text-[var(--label)]">هدف کلی بدن هنوز تنظیم نشده</div>
              <p className="text-[11px] text-[var(--label-2)] leading-relaxed mt-1">
                با «ویرایش اهداف» در پایین صفحه، وزن هدف، سرعت پیشرفت، رکوردهای ۱RM، سایز و برنامه روزانه را ثبت
                کنید؛ بعد از آن نمای کلی مسیر همین‌جا نمایش داده می‌شود.
              </p>
            </div>
          </div>
        )}

        {/* 2. Today's commitment */}
        <div id="today-goal-daily" className={`${CARD} scroll-mt-3 space-y-3`}>
          <SectionHeader
            icon="target"
            onEdit={() => openEditor('habits')}
            title="تعهد امروز"
            subtitle={allDone ? 'همه اهداف امروز کامل شد' : `${fa(doneCount)} از ${fa(totalCount)} هدف انجام شده`}
            aside={
              <span className="shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 tabular-nums">
                {fa(totalScorePct)}٪
              </span>
            }
          />

          <div className="flex items-center gap-3">
            <div
              className="relative w-[86px] h-[86px] shrink-0 flex items-center justify-center"
              role="progressbar"
              aria-valuenow={totalScorePct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="درصد تعهد امروز"
            >
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={radius} className="stroke-black/[0.06] dark:stroke-white/10" strokeWidth="8" fill="none" />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke={allDone ? '#10B981' : '#3B82F6'}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-lg font-black text-[var(--label)] tabular-nums leading-none">
                  {fa(totalScorePct)}٪
                </span>
                <span className="text-[9px] text-[var(--label-3)] mt-1 font-medium">تعهد امروز</span>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-black text-[var(--label)] leading-snug">
                {allDone ? 'آفرین! تمام ستون‌های تعهد روزانه کامل شدند' : `${fa(doneCount)} از ${fa(totalCount)} هدف امروز تکمیل شده`}
              </div>
              <p className="text-[11px] text-[var(--label-3)] mt-1 leading-relaxed">
                {allDone
                  ? 'پیوستگی شما به اهداف امروز فوق‌العاده بوده است. روند منظم کلید اصلی پیشرفت ورزشی است.'
                  : 'هر تیک کوچک، فاصله شما را با هدف کلی کمتر می‌کند.'}
              </p>
            </div>
          </div>

          {allDone ? (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/15 px-2.5 py-2">
              <Icon name="checkCircle" size={14} className="text-emerald-500 shrink-0" />
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                تعهد امروز کامل شد؛ همین روند را حفظ کنید.
              </span>
            </div>
          ) : nextStep ? (
            <div className="flex items-center gap-2 rounded-xl bg-blue-500/[0.08] border border-blue-500/15 px-2.5 py-2">
              <Icon name="arrowLeft" size={14} className="text-blue-500 shrink-0" />
              <span className="text-[11px] text-[var(--label-2)] truncate">
                قدم بعدی: <b className="text-[var(--label)]">{nextStep.labelFa}</b> · {nextStep.statusText}
              </span>
            </div>
          ) : null}

          {missions.length > 0 ? (
            <div className="space-y-1.5">
              {missions.map(m => {
                const pct = Math.round(m.done ? 100 : m.pct || 0)
                return (
                  <div key={m.id} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-1)]/70 dark:bg-black/20 border border-black/5 dark:border-white/5">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        m.done ? (m.isRestDay ? 'bg-blue-500 text-white' : 'bg-emerald-500 text-white') : ''
                      }`}
                      style={{ color: m.done ? '#059669' : '#2563EB', background: m.done ? '#0596691f' : '#2563EB1f' }}
                    >
                      <Icon name={m.done ? (m.isRestDay ? 'moon' : 'check') : m.icon} size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[var(--label)] truncate">{m.labelFa}</div>
                      <div className="text-[11px] text-[var(--label-3)] tabular-nums truncate">{m.statusText}</div>
                    </div>
                    <div className="w-14 h-1.5 rounded-full bg-black/[0.07] dark:bg-white/10 overflow-hidden shrink-0">
                      <div
                        className={`h-full rounded-full ${m.done ? (m.isRestDay ? 'bg-blue-500' : 'bg-emerald-500') : ''}`}
                        style={{ width: `${pct}%`, background: m.done ? '#059669' : '#3B82F6' }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-[11px] text-[var(--label-3)] leading-relaxed">
              برای امروز مأموریتی تعریف نشده است؛ با تعیین اهداف در ویرایش اهداف، تعهد روزانه شما ساخته می‌شود.
            </p>
          )}

          <p className="text-[11px] text-[var(--label-3)] leading-relaxed">
            {isRestDay
              ? 'طبق تقویم ورزشی، امروز تمرینی در نظر گرفته نشده است؛ استراحت هوشمند به ترمیم گلیکوژن و ریکاوری کمک می‌کند.'
              : 'جلسه تمرین با ثبت ست‌ها به‌صورت خودکار تیک می‌خورد؛ پروتئین، کالری و آب از ثبت‌های امروز محاسبه می‌شوند.'}
          </p>
        </div>

        {/* 3. Target plan saved in the goal editor */}
        <div id="today-goal-plan" className={`${CARD} scroll-mt-3 space-y-3`}>
          <SectionHeader icon="calendar" tone="blue" title="برنامه هدف" subtitle="همان چیزی که در ویرایش اهداف ثبت کرده‌اید" onEdit={() => openEditor('habits')} />

          <div className={`${TILE} p-2.5`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[var(--label)]">جلسات تمرین این هفته</span>
              <span className="text-[11px] font-black text-[var(--label)] tabular-nums">
                {weekly.target > 0 ? `${fa(weekly.done)} از ${fa(weekly.target)}` : `${fa(weekly.done)} جلسه`}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-600 transition-[width] duration-500"
                style={{ width: `${weekly.pct}%` }}
              />
            </div>
            <div className="text-[10px] text-[var(--label-3)] mt-1.5 leading-tight">
              {weekly.target > 0
                ? weekly.done >= weekly.target
                  ? 'به هدف هفتگی رسیدید'
                  : `${fa(weekly.target - weekly.done)} جلسه تا هدف هفتگی`
                : 'برای پیگیری، تعداد جلسات هفتگی را در ویرایش اهداف تعیین کنید'}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'protein', label: 'پروتئین', value: dailyTargets.protein, unit: 'گ' },
              { id: 'calories', label: 'کالری', value: dailyTargets.calories, unit: 'ک‌کالری' },
              { id: 'sleep', label: 'خواب', value: dailyTargets.sleep, unit: 'ساعت' },
            ].map(item => (
              <div key={item.id} className={`${TILE} px-1.5 py-2 text-center`}>
                <div className="text-[10px] text-[var(--label-3)]">{item.label}</div>
                <div className="text-sm font-black text-[var(--label)] tabular-nums mt-0.5 leading-tight">
                  {item.value ? fa(fmtNum(item.value)) : '—'}
                </div>
                <div className="text-[9px] text-[var(--label-3)] mt-0.5">{item.value ? item.unit : 'تعیین نشده'}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className={`${TILE} flex items-center gap-2 px-2.5 py-2`}>
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300"><Icon name="moon" size={13} /></span>
              <div className="min-w-0">
                <div className="text-[10px] text-[var(--label-3)]">{'\u0628\u0627\u0632\u0647 \u062e\u0648\u0627\u0628'}</div>
                <div className="truncate text-[11px] font-black tabular-nums text-[var(--label)]">{fa(dailyTargets.targetBedTime)} – {fa(dailyTargets.targetWakeTime)}</div>
              </div>
            </div>
            <div className={`${TILE} flex items-center gap-2 px-2.5 py-2`}>
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300"><Icon name="coffee" size={13} /></span>
              <div className="min-w-0">
                <div className="text-[10px] text-[var(--label-3)]">{'\u0633\u0642\u0641 \u06a9\u0627\u0641\u0626\u06cc\u0646'}</div>
                <div className="truncate text-[11px] font-black tabular-nums text-[var(--label)]">{dailyTargets.maxCaffeineMg ? `${fa(dailyTargets.maxCaffeineMg)} mg` : '—'}</div>
              </div>
            </div>
          </div>
          {dailyTargets.caffeineCutoffHours > 0 && (
            <p className="m-0 text-[10px] leading-relaxed text-[var(--label-3)]">
              {'\u0647\u062f\u0641 \u067e\u0627\u06cc\u0627\u0646 \u06a9\u0627\u0641\u0626\u06cc\u0646'}: {fa(dailyTargets.caffeineCutoffHours)} {'\u0633\u0627\u0639\u062a \u0642\u0628\u0644 \u0627\u0632 \u062e\u0648\u0627\u0628'}
            </p>
          )}
        </div>

        {/* 4. Milestone roadmap */}
        {milestones.length > 0 ? (
          <div id="today-goal-milestones" className={`${CARD} scroll-mt-3 space-y-3`}>
            <SectionHeader
              icon="flag"
              tone="blue"
              onEdit={() => openEditor('milestones')}
              title="نقشه راه هدف"
              subtitle={`${fa(reachedCount)} از ${fa(milestones.length)} ایستگاه فتح شده`}
            />

            <div className="relative pt-1">
              <div className="absolute top-[18px] right-[12.5%] left-[12.5%] h-0.5 bg-black/[0.08] dark:bg-white/10" />
              <div className="relative grid grid-cols-4 gap-1">
                {milestones.map(ms => {
                  const isReached = Boolean(ms.reached)
                  const isActive = !isReached && ms.id === activeId
                  return (
                    <div key={ms.id} className="flex flex-col items-center gap-1 text-center">
                      <span
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black border-2 transition-colors ${
                          isReached
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : isActive
                              ? 'bg-blue-500 border-blue-500 text-white'
                              : 'bg-[var(--surface-1)] border-black/10 dark:border-white/15 text-[var(--label-3)]'
                        }`}
                      >
                        {isReached ? <Icon name="check" size={14} /> : fa(ms.step)}
                      </span>
                      <span className="text-[11px] font-black text-[var(--label)] tabular-nums leading-none">
                        {fa(fmtNum(ms.targetKg))}
                        <span className="text-[9px] font-bold text-[var(--label-3)]"> کگ</span>
                      </span>
                      <span className="text-[9.5px] text-[var(--label-3)] tabular-nums">{fa(ms.pct)}٪</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {activePhase ? (
              <div className={`${TILE} p-2.5`}>
                <div className="text-[11px] font-black text-[var(--label)]">{activePhase.titleFa}</div>
                <p className="text-[10.5px] text-[var(--label-3)] leading-relaxed mt-0.5">{activePhase.descFa}</p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 5. Strength targets */}
        {strengthTargets.length > 0 ? (
          <div id="today-goal-strength" className={`${CARD} scroll-mt-3 space-y-2.5`}>
            <SectionHeader icon="bolt" title="اهداف قدرت (۱RM)" subtitle="رکورد بیشینه یک تکرار" onEdit={() => openEditor('strength')} />
            <div className="grid grid-cols-2 gap-2">
              {strengthTargets.map(t => (
                <div key={t.id} className={`${TILE} p-2.5`}>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1 min-w-0 text-[11px] font-bold text-[var(--label)]">
                      <Icon name={t.icon} size={12} className="opacity-70 shrink-0" />
                      <span className="leading-tight line-clamp-2">{t.label}</span>
                    </span>
                    <span
                      className={`shrink-0 text-[9.5px] font-black px-1.5 py-0.5 rounded-full tabular-nums ${
                        t.progress.achieved
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {t.progress.achieved ? '✓' : `${fa(t.progress.pct)}٪`}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-1 text-[10px] text-[var(--label-3)] tabular-nums">
                    <span>
                      هدف {fa(fmtNum(t.targetKg))} <span className="text-[9px]">{unit}</span>
                    </span>
                    <span className="font-bold text-[var(--label-2)]">
                      فعلی {t.currentKg > 0 ? fa(fmtNum(t.currentKg)) : '—'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${t.progress.achieved ? 'bg-emerald-500' : 'bg-blue-500'}`}
                      style={{ width: `${Math.min(100, t.progress.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* 6. Body composition targets */}
        {measurementItems.length > 0 ? (
          <div id="today-goal-measurements" className={`${CARD} scroll-mt-3 space-y-2.5`}>
            <SectionHeader icon="ruler" tone="blue" title="اهداف سایز و ترکیب بدنی" subtitle="آخرین اندازه‌گیری در برابر هدف" onEdit={() => openEditor('measurements')} />
            <div className="grid grid-cols-2 gap-2">
              {measurementItems.map(it => (
                <div key={it.key} className={`${TILE} p-2.5`}>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-bold text-[var(--label)] truncate">{it.label}</span>
                    <span
                      className={`shrink-0 text-[9.5px] font-black px-1.5 py-0.5 rounded-full tabular-nums ${
                        it.cur == null
                          ? 'bg-black/[0.05] dark:bg-white/10 text-[var(--label-3)]'
                          : it.res.achieved
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {it.cur == null ? 'ثبت نشده' : it.res.achieved ? '✓' : `${fa(fmtNum(it.res.deltaCm))} ${it.unit} تا هدف`}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-1 text-[10px] text-[var(--label-3)] tabular-nums">
                    <span>
                      هدف {fa(fmtNum(it.target))} <span className="text-[9px]">{it.unit}</span>
                    </span>
                    <span className="font-bold text-[var(--label-2)]">
                      فعلی {it.cur != null ? fa(fmtNum(it.cur)) : '—'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${it.res.achieved ? 'bg-emerald-500' : 'bg-blue-500'}`}
                      style={{ width: `${Math.min(100, Math.max(0, it.res.pct))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* 7. Dynamic water target & quick log */}
        <div id="today-goal-water" className={`${CARD} scroll-mt-3 space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-8 h-8 rounded-xl flex items-center justify-center bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
                <Icon name="droplet" size={18} />
              </span>
              <div className="min-w-0">
                <span className="text-sm font-bold text-[var(--label)] block">مصرف آب (محاسبه داینامیک)</span>
                <span className="text-[11px] text-[var(--label-3)] block">بر مبنای وزن و فعالیت ورزشی</span>
              </div>
            </div>

            <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 tabular-nums shrink-0 whitespace-nowrap">
              {fa(waterPct)}٪
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2 text-[11px] tabular-nums">
            <span className="font-black text-sm text-blue-600 dark:text-blue-400 font-mono whitespace-nowrap">
              {fa(currentWaterMl)} / {fa(targetWaterMl)} م‌ل
            </span>
            <span className="text-[var(--label-3)]">
              هدف هیدراتاسیون امروز
            </span>
          </div>

          <div className="w-full bg-black/[0.07] dark:bg-white/10 h-2.5 rounded-full overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, waterPct)}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>

          <p className="text-[11px] text-[var(--label-3)] leading-relaxed">
            هدف هیدراتاسیون از وزن بدن، سطح فعالیت و تمرین امروز محاسبه می‌شود و با هر ثبت به‌روز می‌ماند.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleAddWater(250, 'یک لیوان')}
              aria-label="ثبت یک لیوان آب، ۲۵۰ میلی‌لیتر"
              className="py-1.5 px-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 active:scale-95 text-blue-700 dark:text-blue-300 flex flex-col items-center justify-center gap-0.5 leading-tight transition-all border border-blue-500/20"
            >
              <span className="flex items-center gap-1 text-[11px] font-bold whitespace-nowrap">
                <Icon name="cup" size={13} />
                + یک لیوان
              </span>
              <span className="text-[10px] font-medium tabular-nums opacity-80 whitespace-nowrap">۲۵۰ م‌ل</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddWater(500, 'یک بطری')}
              aria-label="ثبت یک بطری آب، ۵۰۰ میلی‌لیتر"
              className="py-1.5 px-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 active:scale-95 text-blue-700 dark:text-blue-300 flex flex-col items-center justify-center gap-0.5 leading-tight transition-all border border-blue-500/20"
            >
              <span className="flex items-center gap-1 text-[11px] font-bold whitespace-nowrap">
                <Icon name="droplet" size={13} />
                + بطری ورزشی
              </span>
              <span className="text-[10px] font-medium tabular-nums opacity-80 whitespace-nowrap">۵۰۰ م‌ل</span>
            </button>
          </div>
        </div>

        {/* 8. Custom habits */}
        <div id="today-goal-habits" className={`${CARD} scroll-mt-3 space-y-2.5`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-8 h-8 rounded-xl flex items-center justify-center bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
                <Icon name="sparkles" size={18} />
              </span>
              <div className="min-w-0">
                <span className="text-sm font-bold text-[var(--label)] block truncate">عادات سفارشی کاربر</span>
                <span className="text-[11px] text-[var(--label-3)] block">عادت‌های شخصی‌سازی‌شده امروز</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAddHabit(v => !v)}
              className="shrink-0 text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-bold flex items-center gap-1"
            >
              <Icon name={showAddHabit ? 'minus' : 'plus'} size={14} />
              {showAddHabit ? 'انصراف' : 'افزودن عادت'}
            </button>
          </div>

          <AnimatePresence>
            {showAddHabit ? (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleCreateHabit}
                className="flex items-center gap-2 overflow-hidden"
              >
                <input
                  type="text"
                  value={newHabitLabel}
                  onChange={e => setNewHabitLabel(e.target.value)}
                  placeholder="عنوان عادت (مثلاً: مصرف ویتامین یا کشش)"
                  className="flex-1 min-w-0 bg-[var(--surface-1)] text-[var(--label)] text-xs rounded-xl px-3 py-2 border border-black/10 dark:border-white/10 outline-none focus:border-blue-500"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!newHabitLabel.trim()}
                  className="shrink-0 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  ثبت
                </button>
              </motion.form>
            ) : null}
          </AnimatePresence>

          <div className="space-y-2">
            {pillars.filter(p => p.isCustom).length === 0 ? (
              <p className="text-[11px] text-[var(--label-3)] text-center py-1 leading-relaxed">
                هنوز عادت سفارشی ثبت نکرده‌اید. با «افزودن عادت» موارد دلخواه مثل مکمل یا کشش را اضافه کنید.
              </p>
            ) : (
              pillars
                .filter(p => p.isCustom)
                .map(habit => (
                  <div key={habit.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface-1)]/70 dark:bg-black/20 border border-black/5 dark:border-white/5">
                    <button
                      type="button"
                      onClick={() => handleToggleHabit(habit.id)}
                      className="flex items-center gap-2.5 flex-1 min-w-0 text-start"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          habit.done
                            ? 'bg-emerald-500 text-white'
                            : 'border border-black/15 dark:border-white/20 text-transparent'
                        }`}
                      >
                        <Icon name="check" size={14} />
                      </span>
                      <span
                        className={`text-xs font-semibold truncate ${
                          habit.done ? 'line-through text-[var(--label-3)]' : 'text-[var(--label)]'
                        }`}
                      >
                        {habit.labelFa}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveHabit(habit.id, habit.labelFa)}
                      className="text-[var(--label-3)] hover:text-red-500 p-1 transition-colors shrink-0"
                      title="حذف عادت"
                      aria-label={`حذف عادت ${habit.labelFa}`}
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-black/5 dark:border-white/10 relative z-10">
        <button
          type="button"
          onClick={openEditor}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors active:scale-[0.99] shadow-sm"
        >
          <Icon name="pencil" size={15} />
          ویرایش اهداف
        </button>
      </div>
    </div>
  )
}
