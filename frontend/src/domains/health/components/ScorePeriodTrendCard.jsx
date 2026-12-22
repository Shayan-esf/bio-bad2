import { useMemo, useState } from 'react'
import { fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import { HealthCardShell, HealthCardHeader } from './HealthCardPrimitives.jsx'
import { calculateComprehensiveReadiness } from '../lib/readiness/readiness-model.js'
import {
  dateBefore,
  evaluateBiometricsPillar,
  evaluateSleepPillar,
  mean,
} from '../lib/readiness/readiness-pillars.js'

const PERIODS = [
  { id: '7d', days: 7, bucket: 1, labelFa: 'هفتگی', labelEn: '7D' },
  { id: '30d', days: 30, bucket: 1, labelFa: 'ماهانه', labelEn: '30D' },
  { id: '90d', days: 90, bucket: 7, labelFa: '۳ ماهه', labelEn: '3M' },
  { id: '180d', days: 180, bucket: 15, labelFa: '۶ ماهه', labelEn: '6M' },
]

function formatShortDate(iso, isFa) {
  if (!iso || typeof iso !== 'string') return ''
  try {
    return new Intl.DateTimeFormat(isFa ? 'fa-IR-u-ca-persian' : 'en', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }).format(new Date(`${iso}T12:00:00Z`))
  } catch {
    return iso.slice(5)
  }
}

function buildDailyPoints({ tab, S, stamina, iso, now, days }) {
  const dates = Array.from({ length: days }, (_, i) => dateBefore(iso, days - 1 - i))

  if (tab === 'stamina') {
    const map = new Map()
    for (const d of stamina?.dailySeries28 || []) {
      if (d?.date) map.set(d.date, d.load ?? null)
    }
    // Fill older days beyond 28d strictly from real logged workouts/summaries
    const summaries = S?.healthMetrics?.dailySummaries || {}
    const workoutLoad = new Map()
    for (const listKey of ['workouts', 'sessions', 'activities']) {
      for (const w of Array.isArray(S?.[listKey]) ? S[listKey] : []) {
        if (!w || w.completed === false || w.deleted || w._deleted) continue
        const key = typeof w.d === 'string' ? w.d.slice(0, 10) : (typeof w.date === 'string' ? w.date.slice(0, 10) : null)
        if (!key || key > iso) continue
        const dur = Number(w.durationMin ?? w.durationMinutes ?? w.minutes ?? 0) || 0
        const kcal = Number(w.netActiveKcal ?? w.activeCalories ?? w.kcal ?? w.calories ?? 0) || 0
        const rpe = Number(w.rpe ?? w.sessionRpe ?? 0)
        const load = dur > 0
          ? dur * (rpe > 0 ? (rpe / 10) * 1.45 : 0.72)
          : (kcal > 0 ? kcal / 6.5 : 0)
        if (load > 0) workoutLoad.set(key, (workoutLoad.get(key) || 0) + load)
      }
    }
    return dates.map(d => {
      if (map.has(d)) return { date: d, value: map.get(d) }
      if (workoutLoad.has(d)) return { date: d, value: Math.round(workoutLoad.get(d)) }
      const cal = Number(summaries[d]?.activeCalories || 0)
      const steps = Number(summaries[d]?.steps || 0)
      const est = cal > 0 ? Math.round(cal / 8.5) : (steps > 2000 ? Math.round(steps / 220) : null)
      return { date: d, value: est }
    })
  }

  if (tab === 'recovery') {
    return dates.map(d => {
      const sleep = evaluateSleepPillar(S, d)
      const bio = evaluateBiometricsPillar(S, d)
      const parts = []
      if (sleep.score != null) parts.push({ score: sleep.score, w: 0.6 })
      if (bio.score != null) parts.push({ score: bio.score, w: 0.4 })
      const wSum = parts.reduce((s, p) => s + p.w, 0)
      const value = wSum > 0
        ? Math.round(parts.reduce((s, p) => s + p.score * p.w, 0) / wSum)
        : null
      return { date: d, value }
    })
  }

  // Readiness tab
  return dates.map(d => {
    const res = calculateComprehensiveReadiness(S, d, now)
    return { date: d, value: res?.score ?? null }
  })
}

function bucketPoints(daily, bucketSize, isFa) {
  if (bucketSize <= 1) {
    return daily.map(p => ({
      key: p.date,
      label: formatShortDate(p.date, isFa),
      shortLabel: isFa ? fmtNum(p.date.slice(8)) : p.date.slice(8),
      value: p.value,
      recordedDays: p.value != null ? 1 : 0,
      totalDays: 1,
    }))
  }
  const buckets = []
  for (let i = 0; i < daily.length; i += bucketSize) {
    const slice = daily.slice(i, i + bucketSize)
    const vals = slice.map(x => x.value).filter(v => v != null)
    const first = slice[0]?.date
    const last = slice[slice.length - 1]?.date
    buckets.push({
      key: `${first}_${last}`,
      label: `${formatShortDate(first, isFa)} – ${formatShortDate(last, isFa)}`,
      shortLabel: formatShortDate(last, isFa),
      value: vals.length ? Math.round(mean(vals)) : null,
      recordedDays: vals.length,
      totalDays: slice.length,
    })
  }
  return buckets
}

function buildInsight({ validBuckets, recordedDays, totalDays, period, tab, unitLabel, tx }) {
  if (!validBuckets.length) {
    return {
      tone: 'muted',
      text: tx(
        `در بازهٔ ${period.labelFa} هنوز داده‌ای ثبت نشده است. با ثبت منظم، روند و تحلیل هوشمند اینجا نمایش داده می‌شود.`,
        `No data recorded in this ${period.labelEn} window yet. Log consistently to unlock trend insights.`
      ),
    }
  }
  if (validBuckets.length < 2) {
    return {
      tone: 'muted',
      text: tx(
        `فقط ${fmtNum(recordedDays)} روز از ${fmtNum(totalDays)} روز داده دارد؛ با افزودن روزهای بیشتر مقایسهٔ روند دقیق‌تر می‌شود.`,
        `Only ${recordedDays} of ${totalDays} days logged; add more days to compare trend direction.`
      ),
    }
  }

  const half = Math.floor(validBuckets.length / 2)
  const firstAvg = mean(validBuckets.slice(0, half).map(b => b.value))
  const secondAvg = mean(validBuckets.slice(-half).map(b => b.value))
  const delta = Math.round(secondAvg - firstAvg)
  const best = validBuckets.reduce((a, b) => (b.value > a.value ? b : a), validBuckets[0])
  const coveragePct = Math.round((recordedDays / totalDays) * 100)

  const metricName = tab === 'stamina'
    ? tx('بار تمرینی', 'training load')
    : tab === 'recovery'
      ? tx('کیفیت ریکاوری', 'recovery quality')
      : tx('امتیاز آمادگی', 'readiness score')

  if (delta >= 4) {
    return {
      tone: 'good',
      text: tx(
        `روند ${metricName} در بازهٔ ${period.labelFa} صعودی است (+${fmtNum(delta)} ${unitLabel}). اوج در «${best.label}» با ${fmtNum(best.value)} ثبت شده (پوشش داده ${fmtNum(coveragePct)}٪).`,
        `${metricName} is trending upward over ${period.labelEn} (+${delta} ${unitLabel}). Peak was ${best.value} on ${best.label} (${coveragePct}% coverage).`
      ),
    }
  }
  if (delta <= -4) {
    return {
      tone: 'warn',
      text: tx(
        `${metricName} در نیمهٔ اخیر بازهٔ ${period.labelFa} کاهش داشته (${fmtNum(delta)} ${unitLabel}). بهتر است خواب، آب‌رسانی یا حجم تمرین را بازبینی کنی (پوشش داده ${fmtNum(coveragePct)}٪).`,
        `${metricName} dipped in the second half of ${period.labelEn} (${delta} ${unitLabel}). Review sleep, hydration, or training volume (${coveragePct}% coverage).`
      ),
    }
  }
  return {
    tone: 'steady',
    text: tx(
      `${metricName} در بازهٔ ${period.labelFa} پایدار است (تغییر ${fmtNum(Math.abs(delta))} ${unitLabel}). اوج ثبت‌شده: ${fmtNum(best.value)} در «${best.label}».`,
      `${metricName} stayed steady over ${period.labelEn} (${delta >= 0 ? '+' : ''}${delta} ${unitLabel}). Peak recorded: ${best.value} (${best.label}).`
    ),
  }
}

export default function ScorePeriodTrendCard({
  tab = 'readiness',
  S,
  stamina,
  iso,
  now,
  accent = '#0F9F7A',
  tr,
  isFa = true,
}) {
  const tx = (fa, en) => (isFa ? fa : (tr ? tr(fa, en) : en))
  const [periodId, setPeriodId] = useState('7d')
  const period = PERIODS.find(p => p.id === periodId) || PERIODS[0]

  const daily = useMemo(
    () => buildDailyPoints({ tab, S, stamina, iso, now, days: period.days }),
    [tab, S, stamina, iso, now, period.days]
  )

  const buckets = useMemo(
    () => bucketPoints(daily, period.bucket, isFa),
    [daily, period.bucket, isFa]
  )

  const [selectedIdx, setSelectedIdx] = useState(null)
  const effectiveIdx = selectedIdx != null && selectedIdx < buckets.length
    ? selectedIdx
    : Math.max(0, buckets.length - 1)
  const current = buckets[effectiveIdx]

  const validBuckets = buckets.filter(b => b.value != null)
  const recordedDays = daily.filter(d => d.value != null).length
  const peak = validBuckets.length ? Math.max(...validBuckets.map(b => b.value), 1) : 100
  const minVal = validBuckets.length ? Math.min(...validBuckets.map(b => b.value)) : null
  const avgVal = validBuckets.length ? Math.round(mean(validBuckets.map(b => b.value))) : null
  const maxVal = validBuckets.length ? Math.max(...validBuckets.map(b => b.value)) : null
  const unitLabel = tab === 'stamina' ? tx('بار', 'load') : tx('امتیاز', 'pts')

  const insight = buildInsight({
    validBuckets,
    recordedDays,
    totalDays: period.days,
    period,
    tab,
    unitLabel,
    tx,
  })

  const title = tab === 'stamina'
    ? tx('روند و تحلیل استقامت', 'Stamina trend & insight')
    : tab === 'recovery'
      ? tx('روند و تحلیل ریکاوری', 'Recovery trend & insight')
      : tx('روند و تحلیل آمادگی', 'Readiness trend & insight')

  const handlePeriodChange = id => {
    setPeriodId(id)
    setSelectedIdx(null)
  }

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader title={title} icon="trendingUp" showOpen={false} />

      {/* Period selector tabs */}
      <div
        className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-[var(--rscore-soft)] p-1"
        role="tablist"
        aria-label={tx('بازهٔ زمانی نمودار', 'Chart period')}
      >
        {PERIODS.map(p => {
          const active = p.id === period.id
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handlePeriodChange(p.id)}
              className={`min-h-8 rounded-lg px-2 text-[11px] font-bold transition-colors cursor-pointer border-0 ${
                active
                  ? 'text-white shadow-xs'
                  : 'bg-transparent text-[var(--rscore-muted)] hover:text-[var(--rscore-ink)]'
              }`}
              style={active ? { backgroundColor: accent } : undefined}
            >
              {isFa ? p.labelFa : p.labelEn}
            </button>
          )
        })}
      </div>

      {/* Selected point readout & stats strip */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <strong className="text-[22px] font-black tabular-nums text-[var(--rscore-ink)]">
            {current?.value != null ? fmtNum(current.value) : '—'}
          </strong>
          <span className="text-[11px] font-bold text-[var(--rscore-muted)]">
            {current?.label || ''}
          </span>
        </div>
        <span className="text-[10.5px] font-semibold text-[var(--rscore-muted)] tabular-nums">
          {tx(`${fmtNum(recordedDays)} از ${fmtNum(period.days)} روز`, `${recordedDays}/${period.days} days`)}
        </span>
      </div>

      {!validBuckets.length ? (
        <div className="mt-3 rounded-xl bg-[var(--rscore-soft)] px-3 py-5 text-center text-[11.5px] text-[var(--rscore-muted)]">
          {tx('برای این بازه هنوز داده‌ای ثبت نشده است.', 'No recorded data for this period yet.')}
        </div>
      ) : (
        <>
          <div className="mt-3 flex items-end gap-[3px] h-[108px] border-b border-[var(--hc-divider)] pb-1">
            {buckets.map((item, idx) => {
              const isSel = idx === effectiveIdx
              const h = item.value != null ? Math.max(8, Math.round((item.value / peak) * 96)) : 4
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  aria-label={`${item.label}: ${item.value ?? '—'}`}
                  aria-pressed={isSel}
                  className="flex min-w-0 flex-1 flex-col items-center justify-end h-full border-0 bg-transparent p-0 cursor-pointer"
                >
                  <span
                    className="w-full max-w-[28px] rounded-t-[6px] transition-all duration-200"
                    style={{
                      height: h,
                      backgroundColor: item.value == null ? 'var(--rscore-track)' : accent,
                      opacity: item.value == null ? 0.5 : isSel ? 1 : 0.32,
                    }}
                  />
                </button>
              )
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[9.5px] font-medium text-[var(--rscore-muted)]">
            <span>{buckets[0]?.shortLabel}</span>
            {buckets.length > 2 && <span>{buckets[Math.floor(buckets.length / 2)]?.shortLabel}</span>}
            <span>{buckets[buckets.length - 1]?.shortLabel}</span>
          </div>

          {/* Summary stats: avg / max / min */}
          <dl className="m-0 mt-3 grid grid-cols-3 gap-2">
            {[
              [tx('میانگین', 'Avg'), avgVal],
              [tx('بیشینه', 'Peak'), maxVal],
              [tx('کمینه', 'Low'), minVal],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl bg-[var(--rscore-soft)] px-2.5 py-2 text-center">
                <dt className="text-[10px] font-semibold text-[var(--rscore-muted)]">{label}</dt>
                <dd className="m-0 mt-0.5 text-[14px] font-black tabular-nums text-[var(--rscore-ink)]">
                  {val != null ? fmtNum(val) : '—'}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}

      {/* Dynamic data-driven Insight */}
      <div
        className="mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-[11px] leading-[1.75]"
        style={{
          backgroundColor: insight.tone === 'warn'
            ? 'rgba(217, 119, 6, 0.10)'
            : insight.tone === 'good'
              ? 'rgba(15, 159, 122, 0.10)'
              : 'var(--rscore-soft)',
          color: insight.tone === 'warn'
            ? '#B45309'
            : insight.tone === 'good'
              ? '#047857'
              : 'var(--rscore-muted)',
        }}
      >
        <Icon name="sparkles" size={14} className="mt-1 shrink-0" />
        <p className="m-0 font-semibold">{insight.text}</p>
      </div>
    </HealthCardShell>
  )
}
