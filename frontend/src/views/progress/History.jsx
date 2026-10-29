import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, tn, baseLang, getLang, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { EXIDX, exOr } from '@domains/exercises/lib/exercises.js'
import { MUSCLE_NAME, MUSCLES, canonicalMuscle } from '@domains/exercises/lib/muscles.js'
import { bestWeightFor, completedRepsOf } from '@domains/workout/lib/history/history.js'
import { best1RM } from '@domains/workout/lib/progression/onerm.js'
import { exerciseHistory } from '@domains/exercises/lib/exercise-history.js'
import { WorkoutRow, DayNoteRow, workoutDetailSheet, logPastWorkoutSheet, exerciseHistorySheet } from '@app/sheets.jsx'
import { Thumb } from '@domains/media/components/Media.jsx'
import { Segmented } from '@shared/ui/controls.jsx'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import { dayNoteOf } from '@domains/workout/lib/day-notes.js'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import { evaluateWorkoutPrBadges } from '@domains/badges/lib/badges-model.js'
import StrengthTargetCard from '@domains/stats/features/performance/StrengthTargetCard.jsx'
import HistoryShareDialog from './dialogs/HistoryShareDialog.jsx'
import HistoryInfoDialog from './dialogs/HistoryInfoDialog.jsx'

// Newest first: every workout, and in between them the days off you left a note on (#261). A
// note on a day that has a workout too stays in the day sheet; the workout speaks for that day.
export function historyRows(S) {
  const trained = new Set((S.workouts || []).map(w => w?.d))
  const notes = Object.keys(S.dayNotes || {}).filter(d => !trained.has(d)).map(d => ({ d, note: dayNoteOf(S, d) })).filter(x => x.note)
  const rows = [...(S.workouts || []).map(w => ({ d: w.d, w })), ...notes]
  // Stable, so workouts keep the order they are stored in (by day, then start) within a day.
  return rows.map((r, i) => [r, i]).sort((a, b) => (a[0].d < b[0].d ? 1 : a[0].d > b[0].d ? -1 : b[1] - a[1])).map(([r]) => r)
}

export default function History() {
  const nav = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const S = useStore(s => s.S)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'
  const unit = S?.unit || 'kg'
  const displayUnit = isFa ? (unit === 'kg' ? 'ک‌گ' : unit) : unit
  const workouts = S?.workouts || []
  const count = workouts.length

  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const initialTab = searchParams.get('tab') === 'records' ? 'records' : 'sessions'
  const [activeTab, setActiveTab] = useState(initialTab)
  const [q, setQ] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState('all')
  const [selectedExId, setSelectedExId] = useState(null)
  const [chartMetric, setChartMetric] = useState('weight') // 'weight' | 'e1rm' | 'volume'
  const [progressionType, setProgressionType] = useState('all') // 'all' | 'weight' | 'volume' | 'maintained'

  const switchTab = tab => {
    setActiveTab(tab)
    setSearchParams(tab === 'records' ? { tab: 'records' } : {})
  }

  const rows = useMemo(() => historyRows(S), [S])

  // Extract all unique exercises with their best records, 1RM, session-over-session history.
  // `targetMuscle` is canonicalised here so the muscle filter compares against body map slugs.
  const exerciseRecords = useMemo(() => {
    if (!workouts.length) return []

    const chronological = [...workouts].sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : 0))
    const exMap = new Map()

    for (const w of chronological) {
      for (const entry of w.entries || []) {
        if (!entry.id) continue
        const exId = entry.id
        if (!exMap.has(exId)) {
          const snap = entry.muscleSnapshot || {}
          exMap.set(exId, {
            id: exId,
            name: EXIDX[exId] ? exerciseNameFor(exOr(exId)) : (snap.n || entry.n || exId),
            targetMuscle: canonicalMuscle(EXIDX[exId]?.tg) || canonicalMuscle(EXIDX[exId]?.bp)
              || canonicalMuscle(snap.tg) || '',
            eq: EXIDX[exId]?.eq || snap.eq || '',
            bestWeight: 0,
            bestReps: 0,
            best1rm: 0,
            sessions: 0,
            totalSets: 0,
            totalVolume: 0,
            lastDate: w.d,
            sessionHistory: [],
          })
        }

        const record = exMap.get(exId)
        record.sessions += 1
        record.lastDate = w.d

        let sessionMaxW = 0
        let sessionMaxR = 0
        let sessionDoneSets = 0
        let sessionVolume = 0

        for (const set of entry.sets || []) {
          if (set && set.done) {
            const wVal = Number(set.w || 0)
            const rVal = Number(completedRepsOf(set) || 0)
            sessionDoneSets += 1
            sessionVolume += (wVal * rVal)
            record.totalSets += 1
            record.totalVolume += (wVal * rVal)

            if (wVal > sessionMaxW || (wVal === sessionMaxW && rVal > sessionMaxR)) {
              sessionMaxW = wVal
              sessionMaxR = rVal
            }
            if (wVal > record.bestWeight || (wVal === record.bestWeight && rVal > record.bestReps)) {
              record.bestWeight = wVal
              record.bestReps = rVal
            }
          }
        }

        if (sessionDoneSets > 0 || sessionMaxW > 0) {
          record.sessionHistory.push({
            date: w.d,
            maxW: sessionMaxW,
            maxR: sessionMaxR,
            sets: sessionDoneSets,
            volume: sessionVolume,
          })
        }
      }
    }

    for (const [id, rec] of exMap.entries()) {
      const e1 = best1RM(S, id)
      if (e1 && e1.est > 0) {
        rec.best1rm = Math.round(e1.est * 10) / 10
      }
      if (!rec.bestWeight) {
        const bwBest = bestWeightFor(S, id)
        if (bwBest > 0) rec.bestWeight = bwBest
      }

      const h = rec.sessionHistory
      if (h.length >= 2) {
        const curr = h[h.length - 1]
        const prev = h[h.length - 2]
        rec.diffWeight = Math.round((curr.maxW - prev.maxW) * 10) / 10
        rec.diffSets = curr.sets - prev.sets
        rec.diffReps = curr.maxR - prev.maxR
      } else {
        rec.diffWeight = null
        rec.diffSets = null
        rec.diffReps = null
      }
    }

    return [...exMap.values()].sort((a, b) => {
      const aVal = a.best1rm || a.bestWeight || 0
      const bVal = b.best1rm || b.bestWeight || 0
      if (bVal !== aVal) return bVal - aVal
      return b.sessions - a.sessions
    })
  }, [workouts, S])

  // Distinct progression metrics
  const weightGainsCount = exerciseRecords.filter(r => r.diffWeight > 0).length
  const volumeGainsCount = exerciseRecords.filter(r => r.diffSets > 0 || (r.diffWeight >= 0 && r.diffReps > 0)).length
  const maintainedCount = exerciseRecords.filter(r => r.sessionHistory.length >= 2 && r.diffWeight === 0 && r.diffSets === 0 && r.diffReps === 0).length
  const totalSetsSum = exerciseRecords.reduce((acc, r) => acc + r.totalSets, 0)
  const top1RM = Math.max(0, ...exerciseRecords.map(r => r.best1rm || r.bestWeight || 0))
  const topLiftRecord = exerciseRecords[0]

  // Filtered exercises by search, muscle & overload type
  const filteredExercises = useMemo(() => {
    return exerciseRecords.filter(rec => {
      const matchQ = !q.trim() || rec.name.toLowerCase().includes(q.toLowerCase().trim())
      const matchMuscle = selectedMuscle === 'all' || rec.targetMuscle === selectedMuscle

      let matchProgression = true
      if (progressionType === 'weight') {
        matchProgression = rec.diffWeight > 0
      } else if (progressionType === 'volume') {
        matchProgression = rec.diffSets > 0 || (rec.diffWeight >= 0 && rec.diffReps > 0)
      } else if (progressionType === 'maintained') {
        matchProgression = rec.sessionHistory.length >= 2 && rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps === 0
      }

      return matchQ && matchMuscle && matchProgression
    })
  }, [exerciseRecords, q, selectedMuscle, progressionType])

  // Muscle chips
  const muscleChips = useMemo(() => {
    const present = new Set(exerciseRecords.map(r => r.targetMuscle).filter(Boolean))
    return [
      { id: 'all', label: isFa ? 'همه عضلات' : t('All') },
      ...MUSCLES.filter(m => present.has(m)).map(m => ({ id: m, label: t(MUSCLE_NAME[m] || m) })),
    ]
  }, [exerciseRecords, isFa])

  const workoutPrBadgeScopes = useMemo(
    () => evaluateWorkoutPrBadges(S),
    [S]
  )

  // Active chart exercise calculation
  const currentChartExId = selectedExId || exerciseRecords[0]?.id
  const currentChartEx = exerciseRecords.find(r => r.id === currentChartExId) || exerciseRecords[0]
  const historyData = useMemo(() => {
    return currentChartExId ? exerciseHistory(S, currentChartExId, { limit: 100 }) : null
  }, [S, currentChartExId])

  const chartPoints = useMemo(() => {
    if (!historyData) return []
    if (chartMetric === 'e1rm' && historyData.e1rmPoints?.length > 0) {
      return historyData.e1rmPoints.map(p => ({
        t: p.t,
        y: p.y,
        d: p.d,
        note: isFa ? `${toPersianDigits(fmtNum(p.y))} ${displayUnit} (۱RM)` : `${fmtNum(p.y)} ${unit} (1RM)`
      }))
    }
    if (chartMetric === 'volume') {
      return (historyData.sessions || [])
        .map(s => {
          let vol = Number(s.volume) || 0
          if (vol <= 0 && Array.isArray(s.sets)) {
            vol = s.sets.reduce((sum, set) => {
              const w = Number(set?.w) || 0
              const r = Number(completedRepsOf(set) || set?.r || 0)
              return sum + (w * r)
            }, 0)
          }
          return {
            t: s.t,
            y: Math.round(vol),
            d: s.d,
            note: isFa
              ? `${toPersianDigits(fmtNum(Math.round(vol)))} ${displayUnit} (حجم)`
              : `${fmtNum(Math.round(vol))} ${unit} (Vol)`
          }
        })
        .filter(p => p.y > 0)
        .sort((a, b) => (a.t || 0) - (b.t || 0))
    }
    return (historyData.points || []).map(p => ({
      t: p.t,
      y: p.y,
      d: p.d,
      note: isFa
        ? `${toPersianDigits(fmtNum(p.y))} ${historyData.metric === 'reps' ? 'تکرار' : displayUnit}`
        : `${fmtNum(p.y)} ${historyData.metric === 'reps' ? 'reps' : unit}`
    }))
  }, [historyData, chartMetric, isFa, unit, displayUnit])

  const num = v => (isFa ? toPersianDigits(v) : v)
  const weight = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  return (
    <div className="narrow pb-12">
      {/* Top Header */}
      <PageHeader
        title={activeTab === 'records'
          ? (isFa ? 'پیشرفت و رکوردهای تمرینی' : t('Exercise progression & PRs'))
          : (isFa ? 'تاریخچه جلسات' : t('Workout history'))}
        subtitle={activeTab === 'records'
          ? (isFa ? `${toPersianDigits(exerciseRecords.length)} حرکت پایش‌شده · تفکیک اضافه‌بار وزنه و حجم` : `${exerciseRecords.length} tracked exercises`)
          : (isFa ? `${toPersianDigits(count)} جلسه تمرینی ثبت‌شده` : tn('{0} workout', '{0} workouts', count))}
        icon={activeTab === 'records' ? 'trophy' : 'calendar'}
        iconColor={activeTab === 'records' ? 'mint' : 'blue'}
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری کارنامه رکوردها' : 'Share workout records'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی رکوردها و حجم تمرین' : 'Workout progression & 1RM guide'}
      />

      {/* Segmented Top Tabs with clean spacing */}
      <div className="mb-4">
        <Segmented
          className="rec-tabs"
          value={activeTab}
          onChange={switchTab}
          options={[
            { value: 'records', label: isFa ? 'پیشرفت و رکوردها' : t('Progress & PRs'), icon: 'dumbbell' },
            { value: 'sessions', label: isFa ? 'سابقه جلسات' : t('Workouts log'), icon: 'calendar' },
          ]}
        />
      </div>

      {/* TAB 1: EXERCISE PROGRESSION & PRs */}
      {activeTab === 'records' && (
        <div className="rec-page">
          <StrengthTargetCard />

          {/* Achievement Badges Card for PRs & Records */}
          {workoutPrBadgeScopes.length > 0 && (
            <div className="mb-4">
              <AchievementBadgesCard
                title={isFa ? 'نشان‌های رکوردشکنی و کلوب وزنه‌ها' : 'PR & Strength Badges'}
                scopes={workoutPrBadgeScopes}
                accent="#3B82F6"
                unitLabel={isFa ? 'نشان' : 'Badge'}
              />
            </div>
          )}

          {exerciseRecords.length > 0 && (
            <>
              {/* Overview: Three clearly separated metric dimensions */}
              <div className="card mint card-spec p-4 sm:p-5 mb-4">
                <div className="card-spec-header">
                  <div className="card-spec-header-right">
                    <span className="card-icon-squircle mint">
                      <Icon name="trophy" />
                    </span>
                    <div>
                      <h2 className="card-spec-title" style={{ margin: 0 }}>
                        {isFa ? 'خلاصه پیشرفت و رکوردهای تمرینی' : t('Records overview')}
                      </h2>
                      <div className="card-spec-sub">
                        {isFa
                          ? `محاسبه از ${toPersianDigits(totalSetsSum)} ست ثبت‌شده در تمام جلسات`
                          : `From ${totalSetsSum} completed sets`}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rec-overview">
                  {/* Metric 1: Weight Gains */}
                  <div
                    className={`rec-overview-cell cursor-pointer p-2 rounded-xl transition-all ${
                      progressionType === 'weight' ? 'bg-emerald-500/10 ring-1 ring-emerald-500/30' : 'hover:bg-[var(--surface-2)]'
                    }`}
                    onClick={() => setProgressionType(p => p === 'weight' ? 'all' : 'weight')}
                    title={isFa ? 'فیلتر حرکات با افزایش وزنه' : 'Filter by weight gains'}
                  >
                    <span className="rec-overview-lbl text-emerald-600 dark:text-emerald-400">
                      <Icon name="dumbbell" />
                      {isFa ? 'افزایش وزنه' : t('Weight up')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num accent text-emerald-600 dark:text-emerald-400">{num(weightGainsCount)}</span>
                      <span className="rec-overview-unit">{isFa ? 'حرکت' : t('lifts')}</span>
                    </span>
                    <span className="rec-overview-sub">{isFa ? 'رکورد وزنه سنگین‌تر از قبل' : t('Heavier weight')}</span>
                  </div>

                  <span className="rec-overview-sep" aria-hidden="true" />

                  {/* Metric 2: Volume / Sets & Reps Gains */}
                  <div
                    className={`rec-overview-cell cursor-pointer p-2 rounded-xl transition-all ${
                      progressionType === 'volume' ? 'bg-blue-500/10 ring-1 ring-blue-500/30' : 'hover:bg-[var(--surface-2)]'
                    }`}
                    onClick={() => setProgressionType(p => p === 'volume' ? 'all' : 'volume')}
                    title={isFa ? 'فیلتر حرکات با افزایش ست و تکرار' : 'Filter by volume gains'}
                  >
                    <span className="rec-overview-lbl text-blue-600 dark:text-blue-400">
                      <Icon name="flame" />
                      {isFa ? 'افزایش ست/تکرار' : t('Volume/Sets up')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num">{num(volumeGainsCount)}</span>
                      <span className="rec-overview-unit">{isFa ? 'حرکت' : t('lifts')}</span>
                    </span>
                    <span className="rec-overview-sub">{isFa ? 'ست یا تکرار بیشتر با همان وزنه' : t('More reps/sets')}</span>
                  </div>

                  <span className="rec-overview-sep" aria-hidden="true" />

                  {/* Metric 3: Top Estimated 1RM */}
                  <div className="rec-overview-cell p-2">
                    <span className="rec-overview-lbl text-amber-600 dark:text-amber-400">
                      <Icon name="target" />
                      {isFa ? 'برترین ۱RM' : t('Top estimated 1RM')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num">{top1RM > 0 ? weight(top1RM) : '—'}</span>
                      {top1RM > 0 && <span className="rec-overview-unit">{displayUnit}</span>}
                    </span>
                    <span className="rec-overview-sub truncate">
                      {topLiftRecord?.name ? (isFa ? `در ${topLiftRecord.name}` : topLiftRecord.name) : (isFa ? 'ثبت‌شده' : t('Recorded'))}
                    </span>
                  </div>
                </div>

                <div className="card-spec-insight mt-3 p-3 sm:p-3.5 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--sep)] flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center flex-none mt-0.5">
                    <span className="text-xs font-black leading-none">✦</span>
                  </div>
                  <span className="text-xs text-[var(--label-2)] leading-relaxed flex-1">
                    {weightGainsCount > 0 || volumeGainsCount > 0
                      ? (isFa
                          ? `${toPersianDigits(weightGainsCount)} حرکت در وزنه و ${toPersianDigits(volumeGainsCount)} حرکت در ست و تکرار پیشرفت کرده‌اند؛ اضافه بار تدریجی هر دو بُعد را در بر می‌گیرد.`
                          : `${weightGainsCount} lifts gained weight and ${volumeGainsCount} progressed in sets/reps.`)
                      : (isFa
                          ? 'برای فعال شدن موتور اضافه‌بار تدریجی، در جلسه بعدی یک تکرار یا یک پله وزنه به یکی از حرکات اصلی اضافه کنید.'
                          : t('Add a rep or a small weight step next session to start the overload curve.'))}
                  </span>
                </div>
              </div>

              {/* Interactive Progression Chart Card */}
              {currentChartEx && (
                <div className="card blue card-spec p-4 sm:p-5 mb-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0 shadow-2xs">
                        <Icon name="dumbbell" style={{ fontSize: 15 }} />
                      </span>
                      <div className="min-w-0 text-start">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-black text-[var(--label)] truncate m-0">
                            {currentChartEx.name}
                          </h3>
                          {currentChartEx.targetMuscle && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5 font-bold shrink-0">
                              {t(MUSCLE_NAME[currentChartEx.targetMuscle] || currentChartEx.targetMuscle)}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--label-3)]">
                          {isFa ? 'نمودار روند پیشرفت در طول جلسات گذشته' : 'Progression curve over sessions'}
                        </span>
                      </div>
                    </div>

                    {/* Metric Switcher Tabs */}
                    <div className="shrink-0 flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl border border-[var(--sep)] text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setChartMetric('weight')}
                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer border-0 ${
                          chartMetric === 'weight'
                            ? 'bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] font-extrabold shadow-xs'
                            : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
                        }`}
                      >
                        {isFa ? 'وزنه' : 'Weight'}
                      </button>
                      {historyData?.e1rmPoints?.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setChartMetric('e1rm')}
                          className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer border-0 ${
                            chartMetric === 'e1rm'
                              ? 'bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] font-extrabold shadow-xs'
                            : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
                          }`}
                        >
                          {isFa ? '۱RM' : '1RM'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setChartMetric('volume')}
                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer border-0 ${
                          chartMetric === 'volume'
                            ? 'bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] font-extrabold shadow-xs'
                            : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
                        }`}
                      >
                        {isFa ? 'حجم' : 'Volume'}
                      </button>
                    </div>
                  </div>

                  <div className="chart pt-1 pb-1">
                    {chartPoints.length > 0 ? (
                      <LineChart
                        points={chartPoints}
                        h={135}
                        unit={chartMetric === 'volume' ? displayUnit : (historyData?.metric === 'reps' ? (isFa ? 'تکرار' : 'reps') : displayUnit)}
                        color="var(--brand-blue, #2563eb)"
                        axes={true}
                      />
                    ) : (
                      <div className="h-[135px] flex flex-col items-center justify-center text-center p-4 rounded-xl bg-[var(--surface-2)]/40 border border-dashed border-[var(--sep)] my-1">
                        <span className="text-xs font-semibold text-[var(--label-3)]">
                          {isFa ? 'داده‌ای برای این شاخص در جلسات گذشته ثبت نشده است.' : 'No data recorded for this metric yet.'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5 text-[11.5px]">
                    <span className="text-[var(--label-3)] font-medium">
                      {isFa ? 'برای تغییر نمودار، روی هر حرکت در لیست زیر کلیک کنید.' : 'Click any exercise below to display its chart.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => exerciseHistorySheet(currentChartEx.id)}
                      className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer bg-transparent border-0 inline-flex items-center gap-1"
                    >
                      <span>{isFa ? 'مشاهده تاریخچه کامل' : 'Full history'}</span>
                      <Icon name="chevronRight" style={{ fontSize: 11 }} />
                    </button>
                  </div>
                </div>
              )}

              {/* Search & Muscle Filters */}
              <div className="flex flex-col gap-2.5">
                <div className="rec-search">
                  <Icon name="magnifier" />
                  <input
                    type="text"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    placeholder={isFa ? 'جستجو در نام حرکت تمرینی…' : t('Search exercise…')}
                    className="input"
                    aria-label={isFa ? 'جستجوی حرکت' : t('Search exercise')}
                  />
                  {q && (
                    <button
                      type="button"
                      onClick={() => setQ('')}
                      className="rec-search-clear"
                      aria-label={isFa ? 'پاک کردن جستجو' : t('Clear search')}
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Overload Dimension Quick Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  <button
                    type="button"
                    onClick={() => setProgressionType('all')}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                      progressionType === 'all'
                        ? 'bg-black text-white dark:bg-white dark:text-black font-extrabold shadow-xs border-0'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 font-medium'
                    }`}
                  >
                    {isFa ? `همه حرکات (${toPersianDigits(exerciseRecords.length)})` : `All (${exerciseRecords.length})`}
                  </button>

                  <button
                    type="button"
                    onClick={() => setProgressionType('weight')}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      progressionType === 'weight'
                        ? 'bg-emerald-600 text-white font-extrabold shadow-xs border-0'
                        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold'
                    }`}
                  >
                    <Icon name="arrowUp" style={{ fontSize: 11 }} />
                    <span>{isFa ? `افزایش وزنه (${toPersianDigits(weightGainsCount)})` : `Weight Gains (${weightGainsCount})`}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProgressionType('volume')}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      progressionType === 'volume'
                        ? 'bg-blue-600 text-white font-extrabold shadow-xs border-0'
                        : 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 font-bold'
                    }`}
                  >
                    <Icon name="flame" style={{ fontSize: 11 }} />
                    <span>{isFa ? `افزایش ست/تکرار (${toPersianDigits(volumeGainsCount)})` : `Sets/Reps Gains (${volumeGainsCount})`}</span>
                  </button>

                  {maintainedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setProgressionType('maintained')}
                      className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        progressionType === 'maintained'
                          ? 'bg-[var(--surface-3)] text-[var(--label)] font-extrabold shadow-xs border border-black/10'
                          : 'bg-[var(--surface-2)] text-[var(--label-3)] border border-black/5 dark:border-white/5 font-medium'
                      }`}
                    >
                      <span>{isFa ? `تثبیت‌شده (${toPersianDigits(maintainedCount)})` : `Maintained (${maintainedCount})`}</span>
                    </button>
                  )}
                </div>

                {/* Muscle Filter Pill Chips */}
                <div className="chips">
                  {muscleChips.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMuscle(m.id)}
                      className={'chip' + (selectedMuscle === m.id ? ' on' : '')}
                      aria-pressed={selectedMuscle === m.id}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exercise Progression Cards List */}
              {filteredExercises.length > 0 ? (
                <div className="rec-list">
                  {filteredExercises.map(rec => {
                    const isBw = EXIDX[rec.id]?.eq === 'bodyweight' || EXIDX[rec.id]?.eq === 'assisted'
                    const gained = rec.diffWeight > 0 || rec.diffSets > 0 || (rec.diffWeight === 0 && rec.diffReps > 0)
                    const isChartSelected = rec.id === currentChartExId

                    return (
                      <div
                        key={rec.id}
                        className={`rec-row transition-all ${gained ? 'progressed' : ''} ${
                          isChartSelected ? 'ring-2 ring-blue-500/40 bg-blue-500/[0.03]' : ''
                        }`}
                        onClick={() => setSelectedExId(rec.id)}
                        title={isFa ? 'انتخاب برای مشاهده نمودار' : 'Select to view chart'}
                      >
                        {/* Name, tags & best record */}
                        <div className="rec-row-top">
                          <div className="rec-row-id">
                            <Thumb ex={exOr(rec.id)} className="rec-row-thumb" />
                            <div style={{ minWidth: 0 }}>
                              <div className={`rec-row-name ${exerciseNameClass(exOr(rec.id))}`}>{rec.name}</div>
                              <div className="rec-row-tags">
                                {rec.targetMuscle && (
                                  <span className="rec-tag muscle">{t(MUSCLE_NAME[rec.targetMuscle] || rec.targetMuscle)}</span>
                                )}
                                {rec.eq && <span className="rec-tag eq">{t(rec.eq)}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="rec-row-pr">
                            {rec.bestWeight > 0 ? (
                              <>
                                <span className="rec-row-pr-val">
                                  <span className="rec-row-pr-num">{weight(rec.bestWeight)}</span>
                                  <span className="rec-row-pr-unit">{displayUnit}</span>
                                </span>
                                <span className="rec-row-pr-cap">
                                  {rec.bestReps > 1 ? (isFa ? `در ${num(rec.bestReps)} تکرار` : `${rec.bestReps} reps`) : ''}
                                </span>
                              </>
                            ) : isBw ? (
                              <span className="rec-row-bw">{isFa ? 'وزن بدن' : t('Bodyweight')}</span>
                            ) : rec.bestReps > 0 ? (
                              <>
                                <span className="rec-row-pr-val">
                                  <span className="rec-row-pr-num">{num(rec.bestReps)}</span>
                                  <span className="rec-row-pr-unit">{isFa ? 'تکرار' : t('reps')}</span>
                                </span>
                              </>
                            ) : (
                              <span className="rec-row-pr-num" style={{ color: 'var(--label-3)' }}>—</span>
                            )}
                          </div>
                        </div>

                        {/* Session-over-session explicit delta strip */}
                        <div className="rec-delta">
                          <div className="rec-delta-main flex flex-wrap items-center gap-1.5">
                            {rec.diffWeight > 0 ? (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 inline-flex items-center gap-1">
                                <Icon name="arrowUp" style={{ fontSize: 10 }} />
                                {isFa ? `افزایش وزنه: ${weight(rec.diffWeight)}+ ${displayUnit}` : `Weight: +${fmtNum(rec.diffWeight)} ${unit}`}
                              </span>
                            ) : rec.diffWeight < 0 ? (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 inline-flex items-center gap-1">
                                <Icon name="arrowDown" style={{ fontSize: 10 }} />
                                {isFa ? `کاهش وزنه: ${weight(Math.abs(rec.diffWeight))}− ${displayUnit}` : `Weight: ${fmtNum(rec.diffWeight)} ${unit}`}
                              </span>
                            ) : null}

                            {rec.diffSets > 0 && (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 inline-flex items-center gap-1">
                                <Icon name="arrowUp" style={{ fontSize: 10 }} />
                                {isFa ? `افزایش حجم: ${num(rec.diffSets)}+ ست` : `Sets: +${rec.diffSets} sets`}
                              </span>
                            )}

                            {rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps > 0 && (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 inline-flex items-center gap-1">
                                <Icon name="arrowUp" style={{ fontSize: 10 }} />
                                {isFa ? `افزایش تکرار: ${num(rec.diffReps)}+ تکرار` : `Reps: +${rec.diffReps} reps`}
                              </span>
                            )}

                            {rec.sessionHistory.length >= 2 && rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps === 0 && (
                              <span className="rec-delta-note text-xs text-[var(--label-3)] font-medium">
                                {isFa ? 'تثبیت رکورد وزنه و تکرار در جلسه اخیر' : t('Maintained in last workout')}
                              </span>
                            )}

                            {rec.sessionHistory.length === 1 && (
                              <span className="rec-delta-note text-xs text-[var(--label-3)] font-medium">
                                {isFa ? 'جلسه اول · مبنای شروع ثبت شد' : t('Baseline session recorded')}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation()
                              exerciseHistorySheet(rec.id)
                            }}
                            className="rec-delta-link bg-transparent border-0 cursor-pointer"
                            title={isFa ? 'مشاهده تاریخچه کامل و جزئیات ست‌ها' : 'View full history sheet'}
                          >
                            <span>{isFa ? 'جزئیات' : t('Details')}</span>
                            <Icon name="chevronRight" />
                          </button>
                        </div>

                        {/* Timeline of recent sessions */}
                        {rec.sessionHistory.length > 1 && (
                          <div className="rec-timeline">
                            <span className="rec-timeline-lbl">{isFa ? 'روند جلسات:' : 'Timeline:'}</span>
                            {rec.sessionHistory.slice(-4).map((sh, idx, arr) => (
                              <span key={idx} className="rec-tl-node">
                                <span className={'rec-tl-val' + (sh.maxW > 0 ? '' : ' muted')}>
                                  {isFa ? formatPersianDateShort(sh.date) : sh.date.slice(5)}
                                  {' · '}
                                  {sh.maxW > 0
                                    ? (isFa ? `${weight(sh.maxW)} ${displayUnit}` : `${fmtNum(sh.maxW)} ${unit}`)
                                    : (isFa ? `${num(sh.maxR)} تکرار` : `${sh.maxR} reps`)}
                                </span>
                                {idx < arr.length - 1 && <span className="rec-tl-sep">←</span>}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="card card-spec rec-empty">
                  <div className="card-spec-empty">
                    <div className="card-spec-empty-icon">
                      <Icon name="magnifier" />
                    </div>
                    <div className="card-spec-empty-title">
                      {isFa ? 'حرکتی با این مشخصات یافت نشد' : t('No matching exercises')}
                    </div>
                    <div className="card-spec-empty-sub">
                      {isFa ? 'فیلتر ابعاد پیشرفت، عضلات یا عبارت جستجو را تغییر دهید.' : t('Try another search or filter.')}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {exerciseRecords.length === 0 && (
            <div className="card card-spec">
              <div className="card-spec-empty">
                <div className="card-spec-empty-icon mint">
                  <Icon name="dumbbell" />
                </div>
                <div className="card-spec-empty-title">
                  {isFa ? 'هنوز رکوردی ثبت نشده است' : t('No exercise records yet')}
                </div>
                <div className="card-spec-empty-sub">
                  {isFa
                    ? 'با تکمیل اولین جلسه تمرین، بهترین وزنه‌ها، تخمین ۱RM و نمودار اضافه‌بار حرکات در اینجا محاسبه می‌شود.'
                    : t('Complete your first workout to see best weights, 1RM progression, and personal records here.')}
                </div>
                <button
                  type="button"
                  className="h-11 px-5 rounded-2xl font-black text-xs bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] shadow-sm active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-2 border-0"
                  onClick={() => nav('/')}
                >
                  <Icon name="play" style={{ fontSize: 14 }} />
                  <span>{isFa ? 'رفتن به تمرین امروز' : t('Start workout')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SESSIONS LOG */}
      {activeTab === 'sessions' && (
        <>
          <button
            type="button"
            onClick={logPastWorkoutSheet}
            className="w-full h-12 mb-4 px-4 rounded-2xl font-black text-xs sm:text-sm bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] shadow-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap border-0"
          >
            <Icon name="plus" style={{ fontSize: 16 }} />
            <span>{isFa ? 'ثبت جلسه تمرینی گذشته' : t('Log a past workout')}</span>
          </button>

          {rows.length ? (
            <div className="list">
              {rows.map(r =>
                r.w ? (
                  <WorkoutRow key={r.w.id} w={r.w} onClick={() => workoutDetailSheet(r.w)} />
                ) : (
                  <DayNoteRow key={r.d} d={r.d} note={r.note} />
                )
              )}
            </div>
          ) : (
            <div className="empty">
              <div className="ico">
                <Icon name="calendar" />
              </div>
              {t('No workouts logged yet')}
            </div>
          )}
        </>
      )}

      {/* Share Dialog */}
      <HistoryShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalSessions={count}
        totalSets={totalSetsSum}
        totalVolume={exerciseRecords.reduce((acc, r) => acc + (r.totalVolume || 0), 0)}
        topExerciseName={topLiftRecord?.name}
        topExercise1RM={top1RM}
        unit={displayUnit}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Science Dialog */}
      <HistoryInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
