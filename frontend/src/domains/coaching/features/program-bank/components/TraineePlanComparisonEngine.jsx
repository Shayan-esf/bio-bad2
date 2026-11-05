import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, toJalaliDate } from '@shared/lib/i18n/persian-date.js'

import {
  classifyMovement,
  getHistoricalSnapshotsForTrainee,
  HISTORY_IS_MODEL_ESTIMATE,
} from '../lib/plan-comparison-helpers.js'

const NOT_LOGGED = 'ثبت نشده'

// Persian display for a metric that may genuinely be missing.
function dash(value, unit = '') {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return NOT_LOGGED
  return `${toPersianDigits(value)}${unit}`
}

function signed(value, unit = '') {
  if (value == null || !Number.isFinite(Number(value))) return NOT_LOGGED
  return `${value > 0 ? '+' : ''}${toPersianDigits(value)}${unit}`
}

// Compact form for tight tiles: an em dash instead of the full empty-state label.
function mdash(value, unit = '') {
  if (value == null || !Number.isFinite(Number(value))) return '—'
  return `${toPersianDigits(value)}${unit}`
}

const DELTA_TONES = {
  emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  indigo: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  zinc: 'bg-zinc-500/15 text-zinc-500',
  muted: 'bg-[var(--surface-2)] text-[var(--label-3)]',
}

function DeltaTile({ label, delta, current, past, unit, downTone = 'emerald', upTone = 'indigo' }) {
  const tone = delta == null ? 'muted' : delta < 0 ? downTone : upTone
  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-1">
      <div className="text-[11px] text-[var(--label-3)] font-bold flex items-center justify-between gap-1">
        <span>{label}</span>
        <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-md shrink-0 ${DELTA_TONES[tone]}`}>
          {delta == null ? 'بدون داده' : `${delta > 0 ? '+' : ''}${toPersianDigits(delta)}${unit}`}
        </span>
      </div>
      <div className="text-sm sm:text-base font-black text-[var(--label)]">
        {mdash(current, unit)}{' '}
        <span className="text-xs text-[var(--label-3)] font-normal">از {mdash(past, unit)}</span>
      </div>
    </div>
  )
}

export default function TraineePlanComparisonEngine({
  traineesList = [],
  onApplyWorkoutPlan,
  onApplyDietPlan,
  onApplySupplements,
  onOpenDossier,
  toast = () => {},
}) {
  // Top-level mode: cross-sectional (trainee vs trainee) or longitudinal (trainee vs his past months)
  const [comparisonMode, setComparisonMode] = useState('trainee_vs_trainee') // 'trainee_vs_trainee' | 'trainee_history'

  // Trainee vs Trainee state
  const [traineeAId, setTraineeAId] = useState(traineesList[0]?.id || '')
  const [traineeBId, setTraineeBId] = useState(traineesList[1]?.id || traineesList[0]?.id || '')

  // Longitudinal History state
  const [historyTraineeId, setHistoryTraineeId] = useState(traineesList[0]?.id || '')
  const [selectedPeriod, setSelectedPeriod] = useState('1m') // '1m' | '2m' | '3m' | 'baseline'

  const traineeA = useMemo(() => traineesList.find(t => t.id === traineeAId) || traineesList[0], [traineesList, traineeAId])
  const traineeB = useMemo(() => traineesList.find(t => t.id === traineeBId) || traineesList[1] || traineesList[0], [traineesList, traineeBId])
  const historyTrainee = useMemo(() => traineesList.find(t => t.id === historyTraineeId) || traineesList[0], [traineesList, historyTraineeId])

  // Swap handler
  const handleSwap = () => {
    const temp = traineeAId
    setTraineeAId(traineeBId)
    setTraineeBId(temp)
  }

  // Analytical calculations for a trainee — only values the coach actually recorded are returned.
  const analyzeTrainee = (t) => {
    if (!t) return null
    const num = v => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null)
    const weight = num(t.biometrics?.weightKg)
    const days = t.workoutDays || []
    let totalSets = 0
    let totalExercises = 0
    const muscleSets = { push: 0, pull: 0, legs: 0, core: 0, other: 0 }

    days.forEach(d => {
      (d.exercises || []).forEach(e => {
        const s = Number(e.sets) || 0
        totalSets += s
        totalExercises += 1
        const cat = classifyMovement(e, d.title, d.targetMuscles)
        muscleSets[cat] += s
      })
    })

    const calories = num(t.nutrition?.targetCalories)
    const protein = num(t.nutrition?.proteinGrams)
    const carbs = num(t.nutrition?.carbsGrams)
    const fats = num(t.nutrition?.fatsGrams)
    const supplements = t.nutrition?.supplements || []

    const perKg = (grams) => (grams && weight ? Math.round((grams / weight) * 10) / 10 : null)

    const pushPullRatio = muscleSets.pull > 0 ? (muscleSets.push / muscleSets.pull).toFixed(2) : '1.0'

    return {
      totalSets,
      totalExercises,
      daysCount: days.length,
      muscleSets,
      pushPullRatio,
      calories,
      protein,
      carbs,
      fats,
      kcalPerKg: perKg(calories),
      proteinPerKg: perKg(protein),
      supplementsCount: supplements.length,
      supplements,
      weight,
      bodyFatPct: num(t.biometrics?.bodyFatPct),
      muscleMassKg: num(t.biometrics?.muscleMassKg),
      recoveryBattery: num(t.biopadSync?.recoveryBattery),
      strainAvgRpe: num(t.biopadSync?.strainAvgRpe),
      sleepAvgHours: num(t.biopadSync?.sleepAvgHours),
    }
  }

  const statsA = useMemo(() => analyzeTrainee(traineeA), [traineeA])
  const statsB = useMemo(() => analyzeTrainee(traineeB), [traineeB])
  const currentHistoryStats = useMemo(() => analyzeTrainee(historyTrainee), [historyTrainee])

  // Longitudinal snapshots calculation
  const historicalSnapshots = useMemo(() => {
    return getHistoricalSnapshotsForTrainee(historyTrainee)
  }, [historyTrainee])

  const activePastSnapshot = useMemo(() => {
    return historicalSnapshots[selectedPeriod] || historicalSnapshots['1m']
  }, [historicalSnapshots, selectedPeriod])

  // Longitudinal Deltas (Current - Past); null whenever the current value was never recorded
  const deltas = useMemo(() => {
    if (!currentHistoryStats || !activePastSnapshot) return null
    const pastBio = activePastSnapshot.biometrics || {}
    const delta = (cur, past) =>
      cur == null || past == null ? null : Math.round((cur - past) * 10) / 10

    return {
      dWeight: delta(currentHistoryStats.weight, pastBio.weightKg),
      dBfp: delta(currentHistoryStats.bodyFatPct, pastBio.bodyFatPct),
      dMuscle: delta(currentHistoryStats.muscleMassKg, pastBio.muscleMassKg),
      dSets: delta(currentHistoryStats.totalSets, activePastSnapshot.workout?.totalSets),
      dCal: delta(currentHistoryStats.calories, activePastSnapshot.nutrition?.calories),
      dProt: delta(currentHistoryStats.protein, activePastSnapshot.nutrition?.protein),
      dRecovery: delta(currentHistoryStats.recoveryBattery, activePastSnapshot.biopadSync?.recoveryBattery),
    }
  }, [currentHistoryStats, activePastSnapshot])

  // Longitudinal Progress Diagnostic — the past side is always a model estimate here,
  // so every card is labelled as a projection rather than a measured result.
  const longitudinalInsights = useMemo(() => {
    if (!deltas || !historyTrainee) return []
    const list = []
    const isCut = (historyTrainee.goal || '').includes('کات') || (historyTrainee.goal || '').includes('چربی')
    const has = v => v != null && Number.isFinite(v)

    if (isCut) {
      if (has(deltas.dWeight) && has(deltas.dBfp) && deltas.dWeight < 0 && deltas.dBfp < 0) {
        list.push({
          type: 'success',
          icon: 'check',
          title: `تخمین سازگاری در فاز چربی‌سوزی (${dash(Math.abs(deltas.dWeight), 'kg')} کاهش وزن)`,
          text: `در برابر ${activePastSnapshot.label} (تخمین مدل)، مسیر وزن و درصد چربی (${dash(Math.abs(deltas.dBfp), '٪')} کاهش) هم‌سو است. توده عضلانی فعلی: ${dash(currentHistoryStats.muscleMassKg, 'kg')}.`,
        })
      }
    } else {
      if (has(deltas.dMuscle) && deltas.dMuscle > 0) {
        list.push({
          type: 'success',
          icon: 'dumbbell',
          title: `تخمین افزایش توده عضلانی (${signed(deltas.dMuscle, 'kg')} نسبت به مدل)`,
          text: `حجم تمرین هفتگی فعلی ${dash(currentHistoryStats.totalSets, ' ست')} است؛ شیب توده عضلانی نسبت به ${activePastSnapshot.label} (تخمین مدل) صعودی دیده می‌شود.`,
        })
      }
    }

    if (has(deltas.dSets) && deltas.dSets > 5) {
      list.push({
        type: 'info',
        icon: 'rocket',
        title: `رشد حجم تمرینی به میزان ${dash(deltas.dSets, '+ ست')} در هفته`,
        text: `ظرفیت کاری (Work Capacity) نسبت به دوره انتخابی افزایش داشته است.`,
      })
    }

    if (has(deltas.dRecovery) && deltas.dRecovery > 5) {
      list.push({
        type: 'success',
        icon: 'heart',
        title: `بهبود باتری ریکاوری (${signed(deltas.dRecovery, '٪')})`,
        text: `باتری ریکاوری فعلی نسبت به ${activePastSnapshot.label} (تخمین مدل) بالاتر است.`,
      })
    }

    return list
  }, [deltas, historyTrainee, currentHistoryStats, activePastSnapshot])

  // Automated Coach Diagnostic Matrix for Trainee vs Trainee
  const diagnosticInsights = useMemo(() => {
    if (!statsA || !statsB || traineeA?.id === traineeB?.id) return []
    const list = []

    const setsDiff = statsA.totalSets - statsB.totalSets
    const setsDiffPct = statsB.totalSets > 0 ? Math.round((Math.abs(setsDiff) / statsB.totalSets) * 100) : 0
    if (Math.abs(setsDiff) >= 4) {
      const leader = setsDiff > 0 ? traineeA.name : traineeB.name
      const follower = setsDiff > 0 ? traineeB.name : traineeA.name
      list.push({
        id: 'vol_diff',
        type: setsDiffPct > 35 ? 'warning' : 'info',
        icon: 'dumbbell',
        title: `اختلاف حجم تمرین هفتگی (${toPersianDigits(setsDiffPct)}٪ اختلاف)`,
        text: `برنامه «${leader}» با ${toPersianDigits(Math.max(statsA.totalSets, statsB.totalSets))} ست هفتگی، ${toPersianDigits(Math.abs(setsDiff))} ست پرحجم‌تر از «${follower}» طراحی شده است.`,
      })
    }

    if (statsA.proteinPerKg != null && statsB.proteinPerKg != null
      && Math.abs(statsA.proteinPerKg - statsB.proteinPerKg) >= 0.3) {
      const higherProt = statsA.proteinPerKg > statsB.proteinPerKg ? traineeA : traineeB
      const lowerProt = statsA.proteinPerKg > statsB.proteinPerKg ? traineeB : traineeA
      const higherVal = Math.max(statsA.proteinPerKg, statsB.proteinPerKg)
      const lowerVal = Math.min(statsA.proteinPerKg, statsB.proteinPerKg)
      list.push({
        id: 'protein_diff',
        type: lowerVal < 1.8 ? 'warning' : 'success',
        icon: 'apple',
        title: `تراکم پروتئین به ازای وزن (${toPersianDigits(higherVal)}g/kg در برابر ${toPersianDigits(lowerVal)}g/kg)`,
        text: `دریافت پروتئین «${higherProt.name}» در سطح بهینه هایپرتروفی (${toPersianDigits(higherVal)} گرم/کیلوگرم) است، در حالی که «${lowerProt.name}» با ${toPersianDigits(lowerVal)} گرم/کیلوگرم نیاز به بازبینی دارد.`,
      })
    }

    return list
  }, [statsA, statsB, traineeA, traineeB])

  const similarityScore = useMemo(() => {
    if (!statsA || !statsB) return 0
    if (traineeA?.id === traineeB?.id) return 100
    let score = 100
    const volDiff = Math.abs(statsA.totalSets - statsB.totalSets)
    score -= Math.min(25, volDiff * 2)
    if (statsA.calories != null && statsB.calories != null) {
      const calDiff = Math.abs(statsA.calories - statsB.calories)
      score -= Math.min(25, Math.round(calDiff / 40))
    }
    const daysDiff = Math.abs(statsA.daysCount - statsB.daysCount)
    score -= daysDiff * 10
    return Math.max(15, Math.min(100, Math.round(score)))
  }, [statsA, statsB, traineeA, traineeB])

  const handleCopyHistoricalReport = () => {
    if (!currentHistoryStats || !activePastSnapshot || !deltas) return
    const text = `📈 گزارش مقایسه پیشرفت چندماهه شاگرد (بیوپاد کوچ):
────────────────────────
👤 شاگرد: ${historyTrainee.name} (${historyTrainee.goal})
📅 دوره مقایسه: اکنون (${toJalaliDate(new Date())}) در برابر ${activePastSnapshot.label} — دوره گذشته تخمین مدل است، نه اندازه‌گیری ثبت‌شده.

⚖️ ماتریس تغییرات بدنی:
• وزن: ${dash(currentHistoryStats.weight, 'kg')} (${signed(deltas.dWeight, 'kg')})
• درصد چربی: ${dash(currentHistoryStats.bodyFatPct, '٪')} (${signed(deltas.dBfp, '٪')})
• توده عضلانی: ${dash(currentHistoryStats.muscleMassKg, 'kg')} (${signed(deltas.dMuscle, 'kg')})

🏋️‍♂️ تغییرات برنامه تمرینی:
• حجم هفتگی: ${dash(currentHistoryStats.totalSets, ' ست')} در برابر ${dash(activePastSnapshot.workout?.totalSets, ' ست')} (${signed(deltas.dSets, ' ست')})
• اسپلیت فعلی: ${historyTrainee.split || 'ثبت نشده'}

🥗 تغییرات رژیم غذایی:
• کالری: ${dash(currentHistoryStats.calories, ' kcal')} (${signed(deltas.dCal, ' kcal')})
• پروتئین: ${dash(currentHistoryStats.protein, 'g')} (${signed(deltas.dProt, 'g')})

⚡ شاخص ریکاوری بیوپاد: ${dash(currentHistoryStats.recoveryBattery, '٪')} (${signed(deltas.dRecovery, '٪')})
`
    navigator.clipboard.writeText(text)
    toast('گزارش تغییرات تاریخی و ماتریس پیشرفت در کلیپ‌بورد کپی شد.')
  }

  return (
    <div className="space-y-4" dir="rtl">
      {/* Mode Switcher Pill */}
      <div className="p-1 sm:p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setComparisonMode('trainee_vs_trainee')}
          className={`flex-1 py-2 sm:py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
            comparisonMode === 'trainee_vs_trainee'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="person" size={14} />
          <span>مقایسه دو شاگرد با هم (Cross-Sectional)</span>
        </button>

        <button
          type="button"
          onClick={() => setComparisonMode('trainee_history')}
          className={`flex-1 py-2 sm:py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
            comparisonMode === 'trainee_history'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="clock" size={14} />
          <span>مقایسه ماتریس بدنی و برنامه شاگرد با ماه‌های گذشته (Longitudinal)</span>
        </button>
      </div>

      {/* MODE 1: Trainee vs Trainee */}
      {comparisonMode === 'trainee_vs_trainee' && (
        <div className="space-y-4">
          {/* Header & Trainee Selectors */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--sep)] flex flex-col md:flex-row items-center justify-between gap-3">
              {/* Trainee A */}
              <div className="flex-1 w-full flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                  الف
                </div>
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-bold text-[var(--label-3)] mb-0.5">
                    شاگرد اول (Trainee A):
                  </label>
                  <select
                    value={traineeAId}
                    onChange={e => setTraineeAId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs font-black text-[var(--label)] cursor-pointer truncate focus:outline-none focus:border-indigo-500"
                  >
                    {traineesList.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.goal}){t.biometrics?.weightKg ? ` — ${toPersianDigits(t.biometrics.weightKg)}kg` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Swap Button & Similarity Pill */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="w-8 h-8 rounded-xl bg-[var(--surface)] text-[var(--label-2)] hover:text-indigo-600 border border-[var(--sep)] flex items-center justify-center cursor-pointer transition-all hover:scale-105"
                  title="جابجایی شاگرد الف و ب"
                >
                  <Icon name="repeat" size={14} />
                </button>
                <div className="px-2.5 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-black flex items-center gap-1.5">
                  <span className="text-[10px] text-[var(--label-3)]">تطابق:</span>
                  <span>{toPersianDigits(similarityScore)}٪</span>
                </div>
              </div>

              {/* Trainee B */}
              <div className="flex-1 w-full flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                  ب
                </div>
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-bold text-[var(--label-3)] mb-0.5">
                    شاگرد دوم (Trainee B):
                  </label>
                  <select
                    value={traineeBId}
                    onChange={e => setTraineeBId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs font-black text-[var(--label)] cursor-pointer truncate focus:outline-none focus:border-purple-500"
                  >
                    {traineesList.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.goal}){t.biometrics?.weightKg ? ` — ${toPersianDigits(t.biometrics.weightKg)}kg` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Side by side profile cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-3xl bg-[var(--surface)] border-2 border-indigo-500/25 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-md">
                    {traineeA?.initials || 'ش'}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[var(--label)] m-0">{traineeA?.name}</h4>
                    <div className="text-[11px] text-[var(--label-3)]">{traineeA?.goal}</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">وزن</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{mdash(statsA.weight, 'kg')}</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">حجم تمرین</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsA.totalSets)} ست</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">کالری</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{mdash(statsA.calories, ' kcal')}</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-3xl bg-[var(--surface)] border-2 border-purple-500/25 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-sm flex items-center justify-center shadow-md">
                    {traineeB?.initials || 'ش'}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[var(--label)] m-0">{traineeB?.name}</h4>
                    <div className="text-[11px] text-[var(--label-3)]">{traineeB?.goal}</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">وزن</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{mdash(statsB.weight, 'kg')}</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">حجم تمرین</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsB.totalSets)} ست</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">کالری</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{mdash(statsB.calories, ' kcal')}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Diagnostic Insights */}
          {diagnosticInsights.length > 0 && (
            <div className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <Icon name="sparkles" size={16} className="text-amber-500" />
                <span className="text-xs font-black text-[var(--label)]">بینش‌های تشخیصی خودکار مربی:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {diagnosticInsights.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[var(--surface-2)]/70 text-xs space-y-0.5">
                    <div className="font-black text-[var(--label)] flex items-center gap-1.5">
                      <Icon name={item.icon || 'activity'} size={12} className="text-indigo-500" />
                      <span>{item.title}</span>
                    </div>
                    <p className="m-0 text-[11px] text-[var(--label-2)] leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: Longitudinal Trainee History */}
      {comparisonMode === 'trainee_history' && (
        <div className="space-y-4">
          {/* Trainee & Period Selector Header */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-lg shadow-md">
                  <Icon name="clock" size={20} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                    آنالیز سیر زمانی و مقایسه تاریخی ماتریس بدنی شاگرد
                  </h3>
                  <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                    بررسی تغییرات عضلانی، کاهش چربی، پیشرفت حجم تمرین و تطابق تغذیه نسبت به ماه‌های قبل
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyHistoricalReport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)] cursor-pointer"
              >
                <Icon name="clipboard" size={13} />
                <span>کپی گزارش پیشرفت تاریخی</span>
              </button>
            </div>

            {/* Trainee Select & Timeline Pills */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--sep)] flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="w-full md:w-72 flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--label-3)] shrink-0">شاگرد:</span>
                <select
                  value={historyTraineeId}
                  onChange={e => setHistoryTraineeId(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs font-black text-[var(--label)] cursor-pointer focus:outline-none focus:border-indigo-500"
                >
                  {traineesList.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.goal})
                    </option>
                  ))}
                </select>
              </div>

              {/* Timeline selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
                {[
                  { id: '1m', label: '۱ ماه قبل' },
                  { id: '2m', label: '۲ ماه قبل' },
                  { id: '3m', label: '۳ ماه قبل' },
                  { id: 'baseline', label: 'روز ارزیابی اولیه' },
                ].map(p => {
                  const isActive = selectedPeriod === p.id
                  const snapshotDate = historicalSnapshots[p.id]?.jalaliDate
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!snapshotDate}
                      onClick={() => setSelectedPeriod(p.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                        isActive
                          ? 'bg-indigo-600 text-white font-black shadow-xs'
                          : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)]'
                      }`}
                    >
                      <span>{p.label}</span>
                      {snapshotDate && <span className="text-[10px] opacity-75">({snapshotDate})</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {HISTORY_IS_MODEL_ESTIMATE && (
            <div className="flex items-start gap-2 p-3 rounded-2xl border border-[color-mix(in_oklab,var(--amber)_28%,transparent)] bg-[color-mix(in_oklab,var(--amber)_9%,transparent)] text-[11px] leading-relaxed text-[var(--label-2)]">
              <Icon name="history" size={14} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                ستون «دوره گذشته» تخمین مدل بیوپاد است، نه اندازه‌گیری ثبت‌شده شاگرد. برای مقایسه با داده واقعی، توزین و سایز هر جلسه را در بخش پیشرفت بدن ثبت کنید.
              </span>
            </div>
          )}

          {!activePastSnapshot && (
            <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label-3)] flex items-center gap-2">
              <Icon name="dumbbell" size={15} />
              <span>برای این شاگرد وزنی ثبت نشده است؛ پس از ثبت اولین توزین، مقایسه زمانی فعال می‌شود.</span>
            </div>
          )}

          {/* Delta KPI Matrix Cards */}
          {deltas && activePastSnapshot && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <DeltaTile label="تغییر وزن کل" delta={deltas.dWeight} current={currentHistoryStats.weight} past={activePastSnapshot.biometrics?.weightKg} unit="kg" downTone="emerald" />
              <DeltaTile label="درصد چربی بدنی" delta={deltas.dBfp} current={currentHistoryStats.bodyFatPct} past={activePastSnapshot.biometrics?.bodyFatPct} unit="٪" downTone="emerald" upTone="rose" />
              <DeltaTile label="توده عضلانی (SMM)" delta={deltas.dMuscle} current={currentHistoryStats.muscleMassKg} past={activePastSnapshot.biometrics?.muscleMassKg} unit="kg" downTone="amber" />
              <DeltaTile label="حجم تمرین هفتگی" delta={deltas.dSets} current={currentHistoryStats.totalSets} past={activePastSnapshot.workout?.totalSets} unit=" ست" downTone="zinc" />
            </div>
          )}

          {/* Longitudinal AI Insights */}
          {longitudinalInsights.length > 0 && (
            <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <Icon name="sparkles" size={16} className="text-amber-500" />
                <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                  بینش‌های تطبیقی پیشرفت زمانی مربی (Longitudinal Clinical Insights)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {longitudinalInsights.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-xs space-y-1 ${
                      item.type === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-300'
                        : 'bg-indigo-500/10 border-indigo-500/25 text-indigo-800 dark:text-indigo-300'
                    }`}
                  >
                    <div className="font-black flex items-center gap-1.5">
                      <Icon name={item.icon} size={13} />
                      <span>{item.title}</span>
                    </div>
                    <p className="m-0 text-[11px] leading-relaxed opacity-90">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Side by side comparison: Current Month vs Past Snapshot */}
          {currentHistoryStats && historyTrainee && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* CURRENT MONTH */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border-2 border-indigo-500/30 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
                  <span className="text-xs sm:text-sm font-black text-[var(--label)]">وضعیت و برنامه فعلی شاگرد (ماه جاری)</span>
                </div>
                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold">
                  اکنون
                </span>
              </div>

              {/* Current Metrics */}
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="dumbbell" size={13} className="text-amber-500" />
                    <span>برنامه تمرین: {historyTrainee.split || 'اسپلیت جاری'}</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    {toPersianDigits(currentHistoryStats.daysCount)} روز در هفته • {toPersianDigits(currentHistoryStats.totalSets)} ست کاری هفتگی
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="apple" size={13} className="text-emerald-500" />
                    <span>رژیم تغذیه: {mdash(currentHistoryStats.calories, ' kcal')} روزانه</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    پروتئین: {mdash(currentHistoryStats.protein, 'g')} ({mdash(currentHistoryStats.proteinPerKg, 'g/kg')}) • کربو: {mdash(currentHistoryStats.carbs, 'g')}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="bolt" size={13} className="text-purple-500" />
                    <span>مکمل‌ها: {toPersianDigits(currentHistoryStats.supplementsCount)} مکمل فعال</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    {currentHistoryStats.supplements.map(s => s.name).join('، ') || 'مکملی ثبت نشده'}
                  </div>
                </div>
              </div>
            </div>

            {/* PAST PERIOD */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
                  <span className="text-xs sm:text-sm font-black text-[var(--label)]">
                    {activePastSnapshot ? `دوره گذشته: ${activePastSnapshot.label}` : 'دوره گذشته'}
                  </span>
                </div>
                {activePastSnapshot && (
                  <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] font-bold">
                    {activePastSnapshot.jalaliDate}
                  </span>
                )}
              </div>

              {/* Past Metrics */}
              {activePastSnapshot ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                    <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                      <Icon name="dumbbell" size={13} className="text-amber-500" />
                      <span>برنامه تمرین: {activePastSnapshot.workout?.split || NOT_LOGGED}</span>
                    </div>
                    <div className="text-[11px] text-[var(--label-2)]">
                      {mdash(activePastSnapshot.workout?.daysCount, ' روز')} در هفته • {mdash(activePastSnapshot.workout?.totalSets, ' ست')} کاری
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                    <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                      <Icon name="apple" size={13} className="text-emerald-500" />
                      <span>رژیم تغذیه (تخمین): {mdash(activePastSnapshot.nutrition?.calories, ' kcal')} روزانه</span>
                    </div>
                    <div className="text-[11px] text-[var(--label-2)]">
                      پروتئین: {mdash(activePastSnapshot.nutrition?.protein, 'g')} • کربو: {mdash(activePastSnapshot.nutrition?.carbs, 'g')}
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                    <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                      <Icon name="bolt" size={13} className="text-purple-500" />
                      <span>مکمل‌ها: {toPersianDigits((activePastSnapshot.supplements || []).length)} مکمل</span>
                    </div>
                    <div className="text-[11px] text-[var(--label-2)]">
                      {(activePastSnapshot.supplements || []).map(s => s.name).join('، ') || 'مکملی ثبت نشده بود'}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="m-0 text-xs text-[var(--label-3)]">
                  برای ساخت مقایسه زمانی، ابتدا وزن فعلی این شاگرد را ثبت کنید.
                </p>
              )}
            </div>
          </div>
          )}
        </div>
      )}
    </div>
  )
}
