import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { bestWeightFor, completedRepsOf } from '../../../../lib/history/history.js'
import { fmtNum, fmtDate } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { best1RM } from '../../../../lib/progression/onerm.js'
import { exerciseHistorySheet } from '../../../../sheets.jsx'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import { MUSCLE_NAME } from '../../../../lib/exercise/muscles.js'
import LineChart from '../../../../components/charts/LineChart.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

const INITIAL_ROWS = 4

export default function ExerciseProgressCard({ S, workouts = [] }) {
  const nav = useNavigate()
  const [all, setAll] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const unit = S?.unit || 'kg'

  // Extract all unique exercises with their best records, 1RM, and session count
  const exerciseRecords = useMemo(() => {
    if (!workouts.length) return []

    const exMap = new Map()

    for (const w of workouts) {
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
          })
        }

        const record = exMap.get(exId)
        record.sessions += 1
        record.entriesCount += (entry.sets || []).length
        if (w.d && (!record.lastDate || w.d > record.lastDate)) {
          record.lastDate = w.d
        }

        for (const set of entry.sets || []) {
          if (set && set.done) {
            const wVal = Number(set.w || 0)
            const rVal = Number(completedRepsOf(set) || 0)
            if (wVal > record.bestWeight || (wVal === record.bestWeight && rVal > record.bestReps)) {
              record.bestWeight = wVal
              record.bestReps = rVal
            }
          }
        }
      }
    }

    // Compute best 1RM
    for (const [id, rec] of exMap.entries()) {
      const e1 = best1RM(S, id)
      if (e1 && e1.est > 0) {
        rec.best1rm = Math.round(e1.est * 10) / 10
      }
      if (!rec.bestWeight) {
        const bwBest = bestWeightFor(S, id)
        if (bwBest > 0) rec.bestWeight = bwBest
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
  const maxLiftWeight = exerciseRecords.length > 0 ? (exerciseRecords[0].best1rm || exerciseRecords[0].bestWeight || 100) : 100
  const totalSessionsWithPRs = workouts.length
  const shownRecords = all ? exerciseRecords.slice(0, 12) : exerciseRecords.slice(0, INITIAL_ROWS)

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
      {...tappable(() => nav('/history'))}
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
          onClick={e => { e.stopPropagation(); nav('/history') }}
          aria-label={t('History')}
          type="button"
          title={isFa ? 'مشاهده تاریخچه کامل جلسات' : t('History')}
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

      {/* Metric Contextual Description */}
      <div className="card-spec-metric-desc">
        {isFa
          ? `${toPersianDigits(totalSessionsWithPRs)} جلسه تمرینی ثبت‌شده · برای مشاهده منحنی و سابقه هر حرکت روی آن ضربه بزنید.`
          : `${totalSessionsWithPRs} workouts recorded. Tap any exercise row to inspect its full curve.`}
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

      {/* Top 3 Lift Progress Bars Preview */}
      {topAnchorLifts.length > 0 && (
        <div className="card-spec-chart" style={{ padding: '10px 14px', margin: '4px 0' }}>
          <div className="text-[11px] font-bold text-[var(--label-3)] mb-2 uppercase tracking-wider">
            {isFa ? 'برترین رکوردهای قدرتی' : t('Top strength records')}
          </div>
          <div className="flex flex-col gap-2.5">
            {topAnchorLifts.map((rec) => {
              const val = rec.best1rm || rec.bestWeight || 0
              const pct = maxLiftWeight > 0 ? Math.min(100, Math.round((val / maxLiftWeight) * 100)) : 0
              return (
                <div
                  key={rec.id}
                  className="flex flex-col gap-1 cursor-pointer group"
                  onClick={e => {
                    e.stopPropagation()
                    exerciseHistorySheet(rec.id)
                  }}
                  title={isFa ? 'نمایش تحلیل و نمودار حرکت' : t('View curve')}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[var(--label-1)] group-hover:text-[var(--accent)] transition-colors">
                      {rec.name}
                    </span>
                    <span className="text-[var(--label-1)] font-bold">
                      {isFa ? toPersianDigits(fmtNum(rec.bestWeight)) : fmtNum(rec.bestWeight)} {unit}
                      {rec.bestReps > 1 && (
                        <span className="text-[10px] text-[var(--label-3)] font-normal mx-1">
                          × {isFa ? toPersianDigits(rec.bestReps) : rec.bestReps}
                        </span>
                      )}
                      {rec.best1rm > 0 && rec.best1rm !== rec.bestWeight && (
                        <span className="text-[10px] text-emerald-500 font-bold mr-1">
                          (1RM: {isFa ? toPersianDigits(fmtNum(rec.best1rm)) : fmtNum(rec.best1rm)})
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                      style={{ width: `${Math.max(10, pct)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Collapsible Exercise Records List */}
      <div
        className="card-spec-chart"
        style={{ padding: '8px 12px', margin: '4px 0' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] pb-1.5 mb-1 border-b border-[var(--sep)]">
          <span>{isFa ? 'رکوردهای ثبت‌شده حرکات' : t('Exercise PR breakdown')}</span>
          <span className="text-[11px] font-normal text-[var(--label-3)]">
            {isFa ? `${toPersianDigits(exerciseRecords.length)} حرکت` : `${exerciseRecords.length} lifts`}
          </span>
        </div>

        <div className="flex flex-col divide-y divide-[var(--sep)]">
          {shownRecords.map(rec => (
            <div
              key={rec.id}
              className="flex items-center justify-between py-2 text-xs hover:bg-[var(--surface-3)] rounded-lg px-1.5 -mx-1.5 transition-colors cursor-pointer"
              onClick={e => {
                e.stopPropagation()
                exerciseHistorySheet(rec.id)
              }}
            >
              <div className="flex flex-col min-w-0 pr-2">
                <div className="font-semibold text-[var(--label-1)] truncate">
                  {rec.name}
                </div>
                <div className="text-[10px] text-[var(--label-3)] flex items-center gap-1.5 mt-0.5">
                  {rec.targetMuscle && (
                    <span className="capitalize">{t(MUSCLE_NAME[rec.targetMuscle] || rec.targetMuscle)}</span>
                  )}
                  <span>·</span>
                  <span>{isFa ? `${toPersianDigits(rec.sessions)} جلسه` : `${rec.sessions} sessions`}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-none">
                {rec.bestWeight > 0 ? (
                  <div className="text-right">
                    <div className="font-bold text-[var(--label-1)]">
                      {isFa ? toPersianDigits(fmtNum(rec.bestWeight)) : fmtNum(rec.bestWeight)} <span className="text-[10px] text-[var(--label-3)] font-normal">{unit}</span>
                    </div>
                    {rec.bestReps > 0 && (
                      <div className="text-[10px] text-[var(--label-3)]">
                        {isFa ? `${toPersianDigits(rec.bestReps)} تکرار` : `${rec.bestReps} reps`}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-[var(--label-3)]">–</span>
                )}
                <Icon name="chevronRight" className="text-[var(--label-3)] text-xs opacity-70" />
              </div>
            </div>
          ))}
        </div>

        {exerciseRecords.length > INITIAL_ROWS && (
          <div className="text-center pt-2 mt-1">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:opacity-80 transition-opacity bg-transparent border-0 cursor-pointer p-1"
              onClick={e => {
                e.stopPropagation()
                setAll(v => !v)
              }}
            >
              <span>
                {all
                  ? (isFa ? 'نمایش کمتر' : t('Show less'))
                  : (isFa ? `نمایش همه رکوردهای حرکات (${toPersianDigits(exerciseRecords.length)} حرکت)` : t('Show all ({0})', exerciseRecords.length))}
              </span>
              <Icon name={all ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 13 }} />
            </button>
          </div>
        )}
      </div>

      {/* Action awareness bar */}
      <div className="flex items-center justify-between gap-2 pt-1" onClick={e => e.stopPropagation()}>
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => nav('/history')}
        >
          <Icon name="history" style={{ fontSize: 13 }} />
          <span>{isFa ? 'تاریخچه جلسات' : t('History')}</span>
        </button>

        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => nav('/exercises')}
        >
          <Icon name="dumbbell" style={{ fontSize: 13 }} />
          <span>{isFa ? 'کاتالوگ حرکات' : t('Exercises')}</span>
        </button>
      </div>

      {/* Bottom AI Progressive Overload Coaching Insight */}
      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {isFa
            ? 'افزایش ۱ الی ۲.۵ درصدی وزنه یا افزایش ۱ تکرار با فرم صحیح در هر ۲ هفته، مطمئن‌ترین محرک هایپرتروفی و توسعه قدرت عضلانی بدون ریسک مصدومیت است.'
            : t('Adding 1-2.5% load or 1 extra rep with clean form every 2 weeks is the gold standard for hypertrophy and progressive overload.')}
        </span>
      </div>
    </div>
  )
}
