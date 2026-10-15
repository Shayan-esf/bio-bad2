import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { bestWeightFor, completedRepsOf } from '../../../../lib/history/history.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { best1RM } from '../../../../lib/progression/onerm.js'
import { exerciseHistorySheet } from '../../../../sheets.jsx'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import { MUSCLE_NAME } from '../../../../lib/exercise/muscles.js'
import LineChart from '../../../../components/charts/LineChart.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

function RankBadge({ rank, isFa }) {
  if (rank === 0) {
    return (
      <span className="flex-none w-6 h-6 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-black text-[11px] flex items-center justify-center shadow-2xs">
        {isFa ? '۱' : '1'}
      </span>
    )
  }
  if (rank === 1) {
    return (
      <span className="flex-none w-6 h-6 rounded-lg bg-slate-400/15 border border-slate-400/30 text-slate-600 dark:text-slate-300 font-black text-[11px] flex items-center justify-center shadow-2xs">
        {isFa ? '۲' : '2'}
      </span>
    )
  }
  if (rank === 2) {
    return (
      <span className="flex-none w-6 h-6 rounded-lg bg-orange-600/15 border border-orange-600/30 text-orange-600 dark:text-orange-400 font-black text-[11px] flex items-center justify-center shadow-2xs">
        {isFa ? '۳' : '3'}
      </span>
    )
  }
  return (
    <span className="flex-none w-6 h-6 rounded-lg bg-[var(--surface-3)] text-[var(--label-3)] font-bold text-[11px] flex items-center justify-center">
      {isFa ? toPersianDigits(rank + 1) : rank + 1}
    </span>
  )
}

export default function ExerciseProgressCard({ S, workouts = [] }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const unit = S?.unit || 'kg'

  // Extract all unique exercises with their best records, 1RM, session-over-session history
  const exerciseRecords = useMemo(() => {
    if (!workouts.length) return []

    // Sort workouts chronologically for accurate session-over-session diffing
    const chronologicalWorkouts = [...workouts].sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : 0))
    const exMap = new Map()

    for (const w of chronologicalWorkouts) {
      for (const entry of w.entries || []) {
        if (!entry.id) continue
        const exId = entry.id
        if (!exMap.has(exId)) {
          exMap.set(exId, {
            id: exId,
            name: EXIDX[exId] ? exerciseNameFor(EXIDX[exId]) : (entry.muscleSnapshot?.n || entry.n || exId),
            targetMuscle: EXIDX[exId]?.tg || EXIDX[exId]?.bp || entry.muscleSnapshot?.tg || '',
            bestWeight: 0,
            bestReps: 0,
            best1rm: 0,
            sessions: 0,
            lastDate: w.d,
            entriesCount: 0,
            sessionHistory: [], // chronological session snapshots
          })
        }

        const record = exMap.get(exId)
        record.sessions += 1
        record.entriesCount += (entry.sets || []).length
        record.lastDate = w.d

        let sessionMaxW = 0
        let sessionMaxR = 0
        let sessionDoneSets = 0
        let sessionTotalReps = 0

        for (const set of entry.sets || []) {
          if (set && set.done) {
            const wVal = Number(set.w || 0)
            const rVal = Number(completedRepsOf(set) || 0)
            sessionDoneSets += 1
            sessionTotalReps += rVal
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
            totalReps: sessionTotalReps,
          })
        }
      }
    }

    // Compute best 1RM & session-over-session overload deltas
    for (const [id, rec] of exMap.entries()) {
      const e1 = best1RM(S, id)
      if (e1 && e1.est > 0) {
        rec.best1rm = Math.round(e1.est * 10) / 10
      }
      if (!rec.bestWeight) {
        const bwBest = bestWeightFor(S, id)
        if (bwBest > 0) rec.bestWeight = bwBest
      }

      // Calculate session-over-session progressive overload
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

    // Sort by best weight or 1RM, then session count
    return [...exMap.values()].sort((a, b) => {
      const aVal = a.best1rm || a.bestWeight || 0
      const bVal = b.best1rm || b.bestWeight || 0
      if (bVal !== aVal) return bVal - aVal
      return b.sessions - a.sessions
    })
  }, [workouts, S])

  // Compute progression timeline points for the #1 top lift
  const topExHistoryPoints = useMemo(() => {
    if (!exerciseRecords.length || !workouts.length) return []
    const topId = exerciseRecords[0].id
    const pts = []
    for (const w of workouts) {
      if (!w.d) continue
      const tVal = new Date(w.d).getTime()
      let bestW = 0
      let bestR = 0
      for (const entry of w.entries || []) {
        if (entry.id !== topId) continue
        for (const s of entry.sets || []) {
          if (s && s.done) {
            const wVal = Number(s.w || 0)
            const rVal = Number(completedRepsOf(s) || 0)
            if (wVal > bestW) {
              bestW = wVal
              bestR = rVal
            }
          }
        }
      }
      if (bestW > 0) {
        pts.push({
          t: tVal,
          y: bestW,
          d: w.d,
          note: isFa ? `${toPersianDigits(fmtNum(bestW))} ${unit} (${toPersianDigits(bestR)} تکرار)` : `${fmtNum(bestW)} ${unit} (${bestR} reps)`
        })
      }
    }
    return pts.sort((a, b) => a.t - b.t)
  }, [exerciseRecords, workouts, unit, isFa])

  const hasData = exerciseRecords.length > 0
  const topAnchorLifts = exerciseRecords.slice(0, 3)
  const totalSessionsWithPRs = workouts.length

  if (!hasData) {
    return (
      <div className="card card-activity card-spec" {...tappable(() => nav('/'))} style={{ cursor: 'pointer' }}>
        <div className="card-spec-header">
          <div className="card-spec-header-right">
            <span className="card-icon-squircle mint">
              <Icon name="dumbbell" />
            </span>
            <div>
              <h2 className="card-spec-title" style={{ margin: 0 }}>
                {isFa ? 'پیشرفت و رکوردهای تمرینی' : t('Exercise progress')}
              </h2>
              <div className="card-spec-sub">
                {isFa ? 'پایش اضافه‌بار تدریجی و ارتقای رکوردهای قدرتی' : t('Track personal records, estimated 1RM, and progressive overload')}
              </div>
            </div>
          </div>
          <button
            className="card-circle-open-btn"
            onClick={e => { e.stopPropagation(); nav('/exercises') }}
            aria-label={t('Exercises')}
            type="button"
          >
            <span className="sr-only">{t('Exercises')}</span>
            <Icon name="chevronRight" />
          </button>
        </div>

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
            className="card-spec-empty-btn"
            onClick={e => { e.stopPropagation(); nav('/') }}
          >
            <Icon name="play" />
            <span>{isFa ? 'رفتن به تمرین امروز' : t('Start workout')}</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="card card-activity card-spec"
      {...tappable(() => nav('/history?tab=records'))}
      style={{ cursor: 'pointer' }}
    >
      {/* Header */}
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle mint">
            <Icon name="dumbbell" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>
              {isFa ? 'پیشرفت و رکوردهای تمرینی' : t('Exercise progress')}
            </h2>
            <div className="card-spec-sub">
              {isFa ? 'پایش اضافه‌بار تدریجی و ارتقای رکوردهای قدرتی' : t('Track personal records, estimated 1RM, and progressive overload')}
            </div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/history?tab=records') }}
          aria-label={t('History')}
          type="button"
          title={isFa ? 'مشاهده صفحه تفصیلی پیشرفت و رکوردها' : t('History')}
        >
          <span className="sr-only">{t('History')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      {/* Metric Row */}
      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span className="card-spec-num" style={{ fontSize: 26, fontWeight: 800 }}>
            {isFa ? toPersianDigits(exerciseRecords.length) : exerciseRecords.length}
          </span>
          <span className="card-spec-unit" style={{ fontSize: 13, color: 'var(--label-3)' }}>
            {isFa ? 'حرکت پایش‌شده' : t('exercises')}
          </span>
        </div>

        <div className="card-spec-badge green">
          <span className="card-spec-dot" />
          <span>{isFa ? 'اضافه‌بار تدریجی فعال' : t('Overload active')}</span>
        </div>

        {exerciseRecords[0]?.bestWeight > 0 && (
          <div className="card-spec-badge blue">
            <Icon name="trophy" style={{ fontSize: 11 }} />
            <span>
              {isFa
                ? `برترین رکورد: ${toPersianDigits(fmtNum(exerciseRecords[0].bestWeight))} ${unit}`
                : `PR: ${fmtNum(exerciseRecords[0].bestWeight)} ${unit}`}
            </span>
          </div>
        )}
      </div>

      {/* Visual Progression Line Chart */}
      {topExHistoryPoints.length > 1 && (
        <div className="card-spec-chart" style={{ padding: '10px 14px', margin: '4px 0' }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2">
            <span>{isFa ? `روند اضافه‌بار وزنه · ${exerciseRecords[0].name}` : `Progressive overload · ${exerciseRecords[0].name}`}</span>
            <span className="text-[11px] font-semibold text-emerald-500">
              {isFa ? 'نمودار پیشرفت' : t('Overload curve')}
            </span>
          </div>
          <div className="chart">
            <LineChart
              points={topExHistoryPoints}
              h={115}
              unit={unit}
              color="var(--mint, #10b981)"
            />
          </div>
        </div>
      )}

      {/* Top Strength PR Podium Showcase Cards */}
      {topAnchorLifts.length > 0 && (
        <div className="flex flex-col gap-2 my-1" onClick={e => e.stopPropagation()}>
          <div className="flex flex-col gap-2">
            {topAnchorLifts.map((rec, idx) => {
              const isBw = EXIDX[rec.id]?.eq === 'bodyweight' || EXIDX[rec.id]?.eq === 'assisted'

              // Compact inline overload badge
              let overloadChip = null
              if (rec.diffWeight > 0) {
                overloadChip = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <span>↑</span>
                    <span>{isFa ? `+${toPersianDigits(fmtNum(rec.diffWeight))} ${unit} وزنه` : `+${fmtNum(rec.diffWeight)} ${unit}`}</span>
                  </span>
                )
              } else if (rec.diffSets > 0) {
                overloadChip = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-500/15 text-blue-600 dark:text-blue-400">
                    <span>↑</span>
                    <span>{isFa ? `+${toPersianDigits(rec.diffSets)} ست بیشتر` : `+${rec.diffSets} sets`}</span>
                  </span>
                )
              } else if (rec.diffReps > 0) {
                overloadChip = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                    <span>↑</span>
                    <span>{isFa ? `+${toPersianDigits(rec.diffReps)} تکرار` : `+${rec.diffReps} reps`}</span>
                  </span>
                )
              }

              return (
                <motion.div
                  key={rec.id}
                  whileHover={{ scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/[0.07] dark:border-white/[0.08] transition-all cursor-pointer group"
                  onClick={() => exerciseHistorySheet(rec.id)}
                  title={isFa ? 'مشاهده سابقه و نمودار تفصیلی حرکت' : t('View curve')}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <RankBadge rank={idx} isFa={isFa} />
                    <div className="flex flex-col min-w-0">
                      <div className="font-bold text-xs text-[var(--label-1)] group-hover:text-blue-500 transition-colors truncate">
                        {rec.name}
                      </div>
                      <div className="text-[10px] text-[var(--label-3)] flex items-center gap-1.5 mt-0.5">
                        {rec.targetMuscle && (
                          <span className="capitalize">{t(MUSCLE_NAME[rec.targetMuscle] || rec.targetMuscle)}</span>
                        )}
                        <span>·</span>
                        <span>{isFa ? `${toPersianDigits(rec.sessions)} جلسه` : `${rec.sessions} sess`}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-none">
                    {overloadChip}

                    <div className="text-left rtl:text-right">
                      {rec.bestWeight > 0 ? (
                        <div className="font-black text-xs text-[var(--label-1)]">
                          {isFa ? toPersianDigits(fmtNum(rec.bestWeight)) : fmtNum(rec.bestWeight)} <span className="text-[10px] font-normal text-[var(--label-3)]">{unit}</span>
                        </div>
                      ) : isBw ? (
                        <div className="font-bold text-[11px] text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-md">
                          {isFa ? 'وزن بدن' : t('Bodyweight')}
                        </div>
                      ) : rec.bestReps > 0 ? (
                        <div className="font-bold text-xs text-[var(--label-1)]">
                          {isFa ? `${toPersianDigits(rec.bestReps)} تکرار` : `${rec.bestReps} reps`}
                        </div>
                      ) : (
                        <div className="text-xs text-[var(--label-3)]">--</div>
                      )}

                      {rec.bestWeight > 0 && rec.bestReps > 1 && (
                        <div className="text-[10px] text-[var(--label-3)]">
                          {isFa ? `در ${toPersianDigits(rec.bestReps)} تکرار` : `${rec.bestReps} reps`}
                        </div>
                      )}
                    </div>

                    <Icon name="chevronRight" className="text-[var(--label-3)] text-xs opacity-60 group-hover:opacity-100 transition-opacity" />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}

      {/* Direct Clean CTA removed to reduce clutter: whole card is tappable to detail view */}
    </div>
  )
}
