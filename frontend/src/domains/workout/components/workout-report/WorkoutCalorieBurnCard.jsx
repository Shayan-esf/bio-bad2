import { useEffect, useMemo, useState } from 'react'
import { api } from '@shared/api/api.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { fmtNum, toPersianDigits } from '@shared/lib/i18n/format.js'
import { estimateWorkoutBurnLocal } from '../../lib/mets-burn.js'
import './workout-report-overview.css'

// The engine sends a Persian label per bucket; English needs its own. Colours are the
// chart's identity too, so the dot in the list always matches its slice of the bar.
const BUCKETS = {
  compound: { fa: 'حرکات مرکب و سنگین', en: 'Compound lifts', color: '#f97316' },
  isolation: { fa: 'قدرتی و تک‌مفصلی', en: 'Isolation lifts', color: '#f59e0b' },
  cardio: { fa: 'هوازی و کاردیو', en: 'Cardio', color: '#f43f5e' },
  mobility: { fa: 'کششی و موبیلیتی', en: 'Mobility & stretching', color: '#14b8a6' },
  recovery: { fa: 'استراحت بین ست‌ها', en: 'Rest between sets', color: '#94a3b8' },
}

// MET bands used by the intensity scale: 1-3 light, 3-6 moderate, 6-10 vigorous.
const MET_MIN = 1
const MET_MAX = 10
const metPct = v => Math.max(0, Math.min(100, ((v - MET_MIN) / (MET_MAX - MET_MIN)) * 100))
const intensityOf = met => (met < 3 ? 'light' : met < 6 ? 'moderate' : 'vigorous')

const LB_TO_KG = 0.45359237

function resolveUserProfile(st) {
  const p = st?.profile || {}
  const cp = st?.calories?.profile || {}

  // Correctly convert bodyweight from lb to kg when workspace unit is lb
  const loggedBw = Number(st?.bodyweight?.at(-1)?.w)
  let weightKg = Number(p.weightKg ?? cp.weightKg)
  if (!(weightKg > 0) && loggedBw > 0) {
    weightKg = st?.unit === 'lb' ? loggedBw * LB_TO_KG : loggedBw
  } else if (!(weightKg > 0)) {
    const rawW = Number(p.weight ?? cp.weight)
    if (rawW > 0) weightKg = st?.unit === 'lb' ? rawW * LB_TO_KG : rawW
  }

  const heightCm = Number(p.heightCm ?? p.height ?? cp.heightCm ?? cp.height)
  const age = Number(p.age ?? cp.age)
  const sex = p.sex || p.gender || cp.sex || cp.gender || st?.gender || undefined

  return {
    ...(Number.isFinite(weightKg) && weightKg > 0 ? { weightKg: Number(weightKg.toFixed(1)) } : {}),
    ...(Number.isFinite(heightCm) && heightCm > 0 ? { heightCm } : {}),
    ...(Number.isFinite(age) && age > 0 ? { age } : {}),
    ...(sex ? { sex } : {}),
  }
}

export default function WorkoutCalorieBurnCard({ workout, st, isFa = true }) {
  const profilePayload = useMemo(() => resolveUserProfile(st), [st])
  const localBurn = useMemo(
    () => (workout ? estimateWorkoutBurnLocal(workout, profilePayload) : null),
    [workout, profilePayload],
  )
  const [burn, setBurn] = useState(localBurn)
  const [loading, setLoading] = useState(!localBurn)

  const requestKey = useMemo(() => {
    if (!workout) return ''
    const entriesCount = workout.entries?.length || 0
    const setsCount = (workout.entries || []).reduce((n, e) => n + (e.sets?.length || 0), 0)
    return `${workout.id || workout._wid || workout.start || ''}:${workout.start}:${workout.end}:${entriesCount}:${setsCount}:${profilePayload.weightKg || 0}:${profilePayload.heightCm || 0}:${profilePayload.age || 0}`
  }, [workout, profilePayload])

  useEffect(() => {
    if (!workout || !requestKey) {
      setBurn(null)
      setLoading(false)
      return
    }
    let active = true
    if (localBurn) {
      setBurn(localBurn)
      setLoading(false)
    } else {
      setLoading(true)
    }
    api('/api/workouts/burn/estimate', {
      method: 'POST',
      body: JSON.stringify({
        workout: {
          start: workout.start,
          end: workout.end,
          durationMin: workout.durationMin,
          duration: workout.duration,
          entries: (workout.entries || []).map(en => ({
            id: en.id,
            n: en.n,
            bp: en.bp,
            sets: (en.sets || []).map(s => ({
              done: s.done,
              r: s.r,
              w: s.w,
              rpe: s.rpe,
              t: s.t,
              type: s.type,
              warmup: s.warmup,
            })),
          })),
        },
        profile: profilePayload,
      }),
    })
      .then(res => {
        if (active && res?.burn) setBurn(res.burn)
      })
      .catch(() => {
        if (active && localBurn) setBurn(localBurn)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [requestKey, workout, profilePayload, localBurn])

  const [breakdownOpen, setBreakdownOpen] = useState(false)
  const title = isFa ? 'کالری مصرفی این تمرین' : 'Session Calorie Burn'
  const ariaLabel = isFa ? 'کالری مصرفی این تمرین' : 'Workout Calorie Burn'

  if (loading && !burn) {
    return (
      <section className="workout-recap-card workout-recap-burn-card" aria-label={ariaLabel}>
        <header className="workout-recap-heading">
          <div className="workout-recap-heading-lead">
            <CardIcon name="flame" tone="peach" size="md" />
            <div className="min-w-0">
              <h3>{title}</h3>
            </div>
          </div>
        </header>
        <div className="workout-recap-burn-skeleton" aria-hidden="true">
          <div className="workout-recap-burn-skeleton-hero" />
          <div className="workout-recap-burn-skeleton-row">
            <span /><span /><span />
          </div>
        </div>
      </section>
    )
  }

  if (!burn || !(burn.grossKcal > 0)) return null

  const met = Number(burn.effectiveAvgMet) || 0
  const intensity = intensityOf(met)
  const activePct = burn.durationMin > 0
    ? Math.round((burn.activeWorkMin / burn.durationMin) * 100)
    : null
  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))
  const pct = v => (isFa ? toPersianDigits(fmtNum(v)) + '٪' : fmtNum(v) + '%')

  const segments = (Array.isArray(burn.breakdown) ? burn.breakdown : []).map(seg => ({
    ...seg,
    meta: BUCKETS[seg.id] || { fa: seg.labelFa, en: seg.labelFa, color: '#f59e0b' },
  }))
  const breakdownTotal = segments.reduce((sum, seg) => sum + Math.max(0, Number(seg.kcal) || 0), 0)
  const shareOf = seg => (breakdownTotal > 0 ? Math.round((Math.max(0, Number(seg.kcal) || 0) / breakdownTotal) * 100) : 0)
  const topSegment = segments.reduce((best, seg) => {
    if (!best) return seg
    return (Number(seg.kcal) || 0) > (Number(best.kcal) || 0) ? seg : best
  }, null)

  const intensityLabel = intensity === 'light'
    ? (isFa ? 'سبک' : 'Light')
    : intensity === 'moderate'
      ? (isFa ? 'متوسط' : 'Moderate')
      : (isFa ? 'شدید' : 'Vigorous')

  const defaultWeight = burn.weightBasis === 'default_70kg'

  return (
    <section
      className="workout-recap-card workout-recap-burn-card"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={ariaLabel}
    >
      {/* 1. Header: title + the session's average MET, with the band it falls in */}
      <header className="workout-recap-heading">
        <div className="workout-recap-heading-lead">
          <CardIcon name="flame" tone="peach" size="md" />
          <div className="min-w-0">
            <h3>{title}</h3>
          </div>
        </div>
        <span
          className="workout-recap-burn-met"
          data-intensity={intensity}
          title={isFa ? 'میانگین شدت متابولیک این جلسه' : 'Average metabolic intensity of this session'}
        >
          <i aria-hidden="true" />
          <strong dir="ltr">{num(met)}</strong>
          <span dir="ltr">MET</span>
        </span>
      </header>

      {/* 2. Hero: the number a person came for, plus the two that explain it */}
      <div className="workout-recap-burn-hero">
        <span className="workout-recap-burn-hero-label">
          {isFa ? 'مجموع کالری سوزانده‌شده' : 'Total energy burned'}
        </span>
        <div className="workout-recap-burn-hero-value">
          <strong>{num(burn.grossKcal)}</strong>
          <span>{isFa ? 'کیلوکالری' : 'kcal'}</span>
        </div>

        <div className="workout-recap-burn-metrics">
          <div className="workout-recap-burn-metric">
            <b>{num(burn.netActiveKcal)}<small>{isFa ? 'کیلوکالری' : 'kcal'}</small></b>
            <span>{isFa ? 'خالص فعال' : 'Net active'}</span>
          </div>
          <div className="workout-recap-burn-metric">
            <b>{num(burn.kcalPerMin)}<small>{isFa ? 'در دقیقه' : '/min'}</small></b>
            <span>{isFa ? 'سرعت سوزش' : 'Burn rate'}</span>
          </div>
          <div className="workout-recap-burn-metric">
            <b>{activePct == null ? '—' : pct(activePct)}</b>
            <span>{isFa ? 'کار فعال' : 'Active time'}</span>
          </div>
        </div>
      </div>

      {/* 3. MET scale: turns "2.3 MET" into a position between light and vigorous */}
      {met > 0 && (
        <div className="workout-recap-burn-scale-wrap">
          <div className="workout-recap-burn-scale-head">
            <span>{isFa ? 'شدت جلسه' : 'Session intensity'}</span>
            <b>{intensityLabel}</b>
          </div>
          <div
            className="workout-recap-burn-scale"
            role="img"
            aria-label={isFa
              ? `شدت جلسه ${intensityLabel}، ${num(met)} MET`
              : `${intensityLabel} intensity, ${num(met)} MET`}
          >
            <div className="workout-recap-burn-bands" aria-hidden="true">
              <span data-band="light" style={{ width: `${metPct(3)}%` }} />
              <span data-band="moderate" style={{ width: `${metPct(6) - metPct(3)}%` }} />
              <span data-band="vigorous" style={{ width: `${100 - metPct(6)}%` }} />
            </div>
            <span
              className="workout-recap-burn-marker"
              data-intensity={intensity}
              style={{ insetInlineStart: `${metPct(met)}%` }}
              aria-hidden="true"
            />
          </div>
          <div className="workout-recap-burn-bands-labels" aria-hidden="true">
            <span data-band="light" data-active={intensity === 'light' || undefined} style={{ width: `${metPct(3)}%` }}>
              {isFa ? 'سبک' : 'Light'}
            </span>
            <span data-band="moderate" data-active={intensity === 'moderate' || undefined} style={{ width: `${metPct(6) - metPct(3)}%` }}>
              {isFa ? 'متوسط' : 'Moderate'}
            </span>
            <span data-band="vigorous" data-active={intensity === 'vigorous' || undefined} style={{ width: `${100 - metPct(6)}%` }}>
              {isFa ? 'شدید' : 'Vigorous'}
            </span>
          </div>
        </div>
      )}

      {/* 4. Where the energy went: secondary toggle button + collapsible breakdown */}
      {segments.length > 0 && (
        <div className="workout-recap-burn-breakdown relative z-1">
          <button
            type="button"
            onClick={() => setBreakdownOpen(v => !v)}
            aria-expanded={breakdownOpen}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[13px] font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3,rgba(0,0,0,0.04))] active:scale-[0.99] select-none"
          >
            <span>{isFa ? (breakdownOpen ? 'بستن جزئیات مصرف انرژی' : 'مشاهده جزئیات مصرف انرژی') : (breakdownOpen ? 'Hide energy breakdown' : 'View energy breakdown')}</span>
            <Icon
              name="chevronDown"
              size={16}
              className={`text-[var(--label-2)] transition-transform duration-200 ${breakdownOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {breakdownOpen && (
            <div className="mt-3 flex flex-col gap-2.5">
              {topSegment && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-orange-500/15 bg-orange-500/[0.07] px-3 py-2 text-[12px] dark:bg-orange-500/[0.12]">
                  <span className="font-semibold text-[var(--label)]">
                    {isFa
                      ? `بیشترین مصرف انرژی در «${topSegment.meta.fa || topSegment.labelFa}» بود`
                      : `Most energy went to ${topSegment.meta.en}`}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-extrabold text-orange-700 dark:text-orange-300">
                    {pct(shareOf(topSegment))}
                  </span>
                </div>
              )}

              <div className="workout-recap-burn-bar" aria-hidden="true">
                {segments.map(seg => (
                  <i
                    key={seg.id}
                    style={{
                      flexGrow: Math.max(0, Number(seg.kcal) || 0),
                      background: seg.meta.color,
                    }}
                  />
                ))}
              </div>

              <ul className="workout-recap-burn-list">
                {segments.map(seg => (
                  <li key={seg.id} className="workout-recap-burn-bucket">
                    <span className="workout-recap-burn-dot" style={{ background: seg.meta.color }} aria-hidden="true" />
                    <span className="workout-recap-burn-bucket-name">{isFa ? (seg.meta.fa || seg.labelFa) : seg.meta.en}</span>
                    <span className="workout-recap-burn-bucket-min">
                      {num(Math.round(seg.minutes))} {isFa ? 'دقیقه' : 'min'}
                    </span>
                    <span className="workout-recap-burn-bucket-kcal">
                      {num(seg.kcal)}
                      <small>{isFa ? 'کالری' : 'kcal'}</small>
                    </span>
                    <span className="workout-recap-burn-bucket-share">{pct(shareOf(seg))}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

    </section>
  )
}
