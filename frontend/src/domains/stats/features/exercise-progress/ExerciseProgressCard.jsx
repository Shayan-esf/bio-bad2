import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import { bestWeightFor, completedRepsOf } from '../../../workout/lib/history/history.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang, exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { best1RM } from '../../../workout/lib/progression/onerm.js'
import { exerciseHistorySheet } from '@app/sheets.jsx'
import { oneRepMaxSheet } from '@domains/workout/index.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { MUSCLE_NAME } from '../../../exercises/lib/muscles.js'
import { Segmented } from '@shared/ui/controls.jsx'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import Icon from '@shared/ui/Icon.jsx'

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
  const [metricMode, setMetricMode] = useState('weight') // 'weight' | '1rm' | 'volume'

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
        let sessionVolume = 0

        for (const set of entry.sets || []) {
          if (set && set.done) {
            const wVal = Number(set.w || 0)
            const rVal = Number(completedRepsOf(set) || 0)
            sessionDoneSets += 1
            sessionTotalReps += rVal
            sessionVolume += (wVal > 0 ? wVal : 0) * rVal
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
            volume: Math.round(sessionVolume * 10) / 10,
          })
        }
      }
    }

    const now = Date.now()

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
        rec.diffVolume = Math.round((curr.volume - prev.volume) * 10) / 10
        rec.volChangePct = prev.volume > 0 ? Math.round(((curr.volume - prev.volume) / prev.volume) * 100) : null
      } else {
        rec.diffWeight = null
        rec.diffSets = null
        rec.diffReps = null
        rec.diffVolume = null
        rec.volChangePct = null
      }

      const recDate = rec.lastDate ? new Date(rec.lastDate).getTime() : 0
      rec.isRecentPR = (rec.diffWeight > 0 || rec.diffReps > 0 || (rec.volChangePct != null && rec.volChangePct > 0)) && (now - recDate <= 30 * 86400000)
    }

    // Sort by chosen metricMode
    return [...exMap.values()].sort((a, b) => {
      if (metricMode === '1rm') {
        const aVal = a.best1rm || a.bestWeight || 0
        const bVal = b.best1rm || b.bestWeight || 0
        if (bVal !== aVal) return bVal - aVal
      } else if (metricMode === 'volume') {
        const aVol = a.sessionHistory[a.sessionHistory.length - 1]?.volume || 0
        const bVol = b.sessionHistory[b.sessionHistory.length - 1]?.volume || 0
        if (bVol !== aVol) return bVol - aVol
      } else {
        const aVal = a.bestWeight || 0
        const bVal = b.bestWeight || 0
        if (bVal !== aVal) return bVal - aVal
      }
      return b.sessions - a.sessions
    })
  }, [workouts, S, metricMode])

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
      let sessionVol = 0
      for (const entry of w.entries || []) {
        if (entry.id !== topId) continue
        for (const s of entry.sets || []) {
          if (s && s.done) {
            const wVal = Number(s.w || 0)
            const rVal = Number(completedRepsOf(s) || 0)
            sessionVol += (wVal > 0 ? wVal : 0) * rVal
            if (wVal > bestW || (wVal === bestW && rVal > bestR)) {
              bestW = wVal
              bestR = rVal
            }
          }
        }
      }
      if (bestW > 0 || sessionVol > 0) {
        let yVal = bestW
        let note = ''
        if (metricMode === '1rm') {
          // Epley: w * (1 + r / 30)
          const est1 = Math.round(bestW * (1 + (bestR > 1 ? bestR / 30 : 0)) * 10) / 10
          yVal = est1
          note = isFa ? `1RM تخمینی: ${toPersianDigits(fmtNum(est1))} ${unit}` : `Est. 1RM: ${fmtNum(est1)} ${unit}`
        } else if (metricMode === 'volume') {
          yVal = Math.round(sessionVol)
          note = isFa ? `حجم جلسه: ${toPersianDigits(fmtNum(Math.round(sessionVol)))} ${unit}` : `Volume: ${fmtNum(Math.round(sessionVol))} ${unit}`
        } else {
          yVal = bestW
          note = isFa ? `${toPersianDigits(fmtNum(bestW))} ${unit} (${toPersianDigits(bestR)} تکرار)` : `${fmtNum(bestW)} ${unit} (${bestR} reps)`
        }
        pts.push({
          t: tVal,
          y: yVal,
          d: w.d,
          note
        })
      }
    }
    return pts.sort((a, b) => a.t - b.t)
  }, [exerciseRecords, workouts, unit, isFa, metricMode])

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

      {/* Metric Mode Filter */}
      {/* Metric Mode Filter Tabs & 1RM Calculator Launcher */}
      <div className="my-2 flex items-center justify-between gap-2 flex-wrap" onClick={e => e.stopPropagation()}>
        <Segmented
          className="seg-range"
          value={metricMode}
          onChange={setMetricMode}
          options={[
            { value: 'weight', label: isFa ? 'بیشینه وزنه' : 'Max Weight' },
            { value: '1rm', label: isFa ? 'تخمین 1RM' : 'Est. 1RM' },
            { value: 'volume', label: isFa ? 'اضافه‌بار حجمی' : 'Volume Overload' },
          ]}
        />
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            oneRepMaxSheet({
              initialWeight: exerciseRecords[0]?.bestWeight || 100,
              initialReps: exerciseRecords[0]?.bestReps || 5,
              exerciseName: exerciseRecords[0]?.name || '',
              initialUnit: unit,
            })
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs border border-blue-500/20 transition-all active:scale-[0.98] cursor-pointer"
          title={isFa ? 'باز کردن ماشین‌حساب پیشرفته 1RM' : 'Open 1RM Calculator'}
        >
          <Icon name="calculator" size={13} />
          <span>{isFa ? 'ماشین‌حساب ۱RM' : '1RM Calc'}</span>
        </button>
      </div>

      {/* Visual Progression Line Chart */}
      {topExHistoryPoints.length > 1 && (
        <div className="card-spec-chart" style={{ padding: '10px 14px', margin: '4px 0' }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2">
            <span>
              {metricMode === '1rm'
                ? (isFa ? `روند تخمین 1RM · ${exerciseRecords[0].name}` : `Est. 1RM trend · ${exerciseRecords[0].name}`)
                : metricMode === 'volume'
                ? (isFa ? `روند حجم جلسه تمرینی · ${exerciseRecords[0].name}` : `Session volume trend · ${exerciseRecords[0].name}`)
                : (isFa ? `روند اضافه‌بار وزنه · ${exerciseRecords[0].name}` : `Progressive overload · ${exerciseRecords[0].name}`)}
            </span>
            <span className="text-[11px] font-semibold text-emerald-500">
              {metricMode === '1rm' ? (isFa ? 'نمودار 1RM' : '1RM Curve') : metricMode === 'volume' ? (isFa ? 'نمودار حجم' : 'Volume Curve') : (isFa ? 'نمودار پیشرفت' : t('Overload curve'))}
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
              if (metricMode === 'volume' && rec.volChangePct != null) {
                const isPos = rec.volChangePct >= 0
                overloadChip = (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${isPos ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'}`}>
                    <span>{isPos ? '↑' : '↓'}</span>
                    <span>{isPos ? '+' : ''}{isFa ? toPersianDigits(rec.volChangePct) : rec.volChangePct}٪ {isFa ? 'حجم' : 'vol'}</span>
                  </span>
                )
              } else if (rec.diffWeight > 0) {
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
                      {metricMode === '1rm' ? (
                        <>
                          <div className="font-black text-xs text-[var(--label-1)] flex items-center justify-end gap-1">
                            {rec.best1rm > 0 ? (
                              <>
                                <span>{isFa ? toPersianDigits(fmtNum(rec.best1rm)) : fmtNum(rec.best1rm)}</span>
                                <span className="text-[10px] font-normal text-[var(--label-3)]">{unit}</span>
                              </>
                            ) : (
                              <span>--</span>
                            )}
                            {rec.isRecentPR && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-amber-500/20 text-amber-600 dark:text-amber-400">PR</span>
                            )}
                          </div>
                          <div className="text-[10px] text-[var(--label-3)]">
                            {isFa ? 'تخمین ۱ تکرار' : 'Est. 1RM'}
                          </div>
                        </>
                      ) : metricMode === 'volume' ? (
                        <>
                          <div className="font-black text-xs text-[var(--label-1)]">
                            {toPersianDigits(fmtNum(rec.sessionHistory[rec.sessionHistory.length - 1]?.volume || 0))} <span className="text-[10px] font-normal text-[var(--label-3)]">{unit}</span>
                          </div>
                          <div className="text-[10px] text-[var(--label-3)]">
                            {isFa ? 'حجم جلسه اخیر' : 'Last session vol'}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-black text-xs text-[var(--label-1)] flex items-center justify-end gap-1">
                            {rec.bestWeight > 0 ? (
                              <>
                                <span>{isFa ? toPersianDigits(fmtNum(rec.bestWeight)) : fmtNum(rec.bestWeight)}</span>
                                <span className="text-[10px] font-normal text-[var(--label-3)]">{unit}</span>
                              </>
                            ) : isBw ? (
                              <span className="font-bold text-[11px] text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-md">
                                {isFa ? 'وزن بدن' : t('Bodyweight')}
                              </span>
                            ) : rec.bestReps > 0 ? (
                              <span>{isFa ? `${toPersianDigits(rec.bestReps)} تکرار` : `${rec.bestReps} reps`}</span>
                            ) : (
                              <span>--</span>
                            )}
                            {rec.isRecentPR && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-amber-500/20 text-amber-600 dark:text-amber-400">PR</span>
                            )}
                          </div>
                          {rec.bestWeight > 0 && rec.bestReps > 1 && (
                            <div className="text-[10px] text-[var(--label-3)]">
                              {isFa ? `در ${toPersianDigits(rec.bestReps)} تکرار` : `${rec.bestReps} reps`}
                            </div>
                          )}
                        </>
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
