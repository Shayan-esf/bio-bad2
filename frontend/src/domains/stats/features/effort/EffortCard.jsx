import { useMemo, useState } from 'react'
import {
  displayScale, scaleName, toScale, effortSummary, effortWeeks,
  effortHistogram, HARD_RIR, MIN_RATED
} from '../../../workout/lib/progression/effort.js'
import { anchorsByWorkout, resolveSetRir, LB_TO_KG } from '../../../workout/lib/progression/recovery.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CardHeader } from '@shared/ui'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import { Segmented } from '@shared/ui/controls.jsx'
import Icon from '@shared/ui/Icon.jsx'

function profileBodyweightKg(S) {
  const entries = S.bodyweight || []
  if (!entries.length) return null
  const last = entries.slice().sort((a, b) => String(a.d).localeCompare(String(b.d))).at(-1)
  if (!last || !(last.w > 0)) return null
  return S.unit === 'lb' ? last.w * LB_TO_KG : last.w
}

export default function EffortCard({ S, nav }) {
  const [win, setWin] = useState(90)
  const isFa = baseLang(getLang()) === 'fa'
  const kind = displayScale(S)
  const hd = scaleName(kind)
  const logged = effortSummary(S, win)
  const blend = logged.rated < MIN_RATED
  const opts = useMemo(() => ({ unit: S.unit, bodyweightKg: profileBodyweightKg(S) }), [S.unit, S.bodyweight])
  const anchors = useMemo(
    () => (blend ? anchorsByWorkout(S.workouts, opts) : new Map()),
    [blend, S.workouts, opts],
  )
  const resolve = (s, w, e) => resolveSetRir(s, s, e, w, anchors.get(w), opts)
  const sum = blend ? effortSummary(S, win, resolve) : logged
  const weeks = blend ? effortWeeks(S, win, resolve) : effortWeeks(S, win)
  const hist = blend ? effortHistogram(S, win, resolve) : effortHistogram(S, win)
  const totalSets = hist.reduce((total, bin) => total + bin.n, 0)
  const pts = weeks.map(w => ({ t: w.t, y: toScale(kind, w.rir), note: t('{0} sets', w.n) }))

  const hardPct = sum.hardPct != null ? Math.round(sum.hardPct * 100) : null
  const hasData = sum.rated > 0 || sum.est > 0

  // The summary block reads one number off a scale and one off a share, so both need a
  // reference point: the average sits on a 0-5 RIR axis with the effective band shaded,
  // and the hard-set share fills its own bar. Thresholds are the module's own (HARD_RIR),
  // so the verdict cannot drift from what the histogram below counts as hard.
  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))
  const binLabel = b => kind === 'rpe'
    ? (b.tail ? '≤ ' : '') + num(10 - b.rir)
    : num(b.rir) + (b.tail ? '+' : '')
  const avgRir = sum.avg
  const idealLow = Math.min(toScale(kind, 1), toScale(kind, HARD_RIR))
  const idealHigh = Math.max(toScale(kind, 1), toScale(kind, HARD_RIR))
  const idealLabel = `${hd} ${num(idealLow)}–${num(idealHigh)}`
  const avgShown = avgRir == null ? null : toScale(kind, avgRir)
  const needle = avgRir == null ? null : Math.max(0, Math.min(100, (avgRir / 5) * 100))
  const avgTone = avgRir == null ? 'gray' : avgRir < 1 ? 'purple' : avgRir <= HARD_RIR ? 'green' : 'orange'
  const avgVerdict = avgTone === 'gray'
    ? (isFa ? 'دادهٔ کم' : t('Low data'))
    : avgTone === 'purple'
      ? (isFa ? 'نزدیک واماندگی' : t('Near failure'))
      : avgTone === 'green'
        ? (isFa ? 'در محدودهٔ مؤثر' : t('In the effective range'))
        : (isFa ? 'سبک‌تر از مؤثر' : t('Above the effective range'))
  const axisStart = `${hd} ${isFa ? toPersianDigits(toScale(kind, 0)) : toScale(kind, 0)}`
  const axisEnd = kind === 'rpe'
    ? `${hd} ≤ ${isFa ? toPersianDigits(toScale(kind, 5)) : toScale(kind, 5)}`
    : `${hd} ${isFa ? toPersianDigits(toScale(kind, 5)) : toScale(kind, 5)}+`
  const hardRule = kind === 'rpe'
    ? `${hd} ≥ ${isFa ? toPersianDigits(toScale(kind, HARD_RIR)) : toScale(kind, HARD_RIR)}`
    : `${hd} ≤ ${isFa ? toPersianDigits(toScale(kind, HARD_RIR)) : toScale(kind, HARD_RIR)}`
  const hardColor = hardPct == null ? 'var(--label-3)' : hardPct >= 60 ? 'var(--green)' : hardPct >= 35 ? 'var(--blue)' : 'var(--orange)'
  const reading = avgRir == null
    ? (isFa
        ? `برای خواندن میانگین شدت، دست‌کم ${num(MIN_RATED)} ست ارزیابی‌شده لازم است.`
        : t('Rate at least {0} sets to read your average effort.', MIN_RATED))
    : avgRir < 1
      ? (isFa
          ? 'میانگین شدت به واماندگی چسبیده؛ یک تکرار در مخزن نگه دار تا ست بعدی هم کیفیت داشته باشد.'
          : t('Your average sits at failure; leave a rep in reserve so the next set still holds up.'))
      : avgRir > HARD_RIR
        ? (isFa
            ? 'میانگین شدت سبک‌تر از محدودهٔ مؤثر است؛ ست‌های کاری را یک تکرار نزدیک‌تر به واماندگی ببر.'
            : t('Your average sits above the effective range; move working sets one rep closer to failure.'))
        : hardPct == null
          ? (isFa ? 'میانگین شدت در محدودهٔ مؤثر است.' : t('Your average effort is in the effective range.'))
          : (isFa
              ? `میانگین شدت در محدودهٔ مؤثر است و ${toPersianDigits(hardPct)}٪ ست‌هایت نزدیک واماندگی اجرا شده‌اند.`
              : t('{0}% of your sets ran close to failure, and the average lands in the effective range.', hardPct))

  return (
    <div className="card card-stress card-spec">
      {/* Header */}
      <CardHeader
        title={isFa ? 'شدت تمرین' : t('Effort')}
        subtitle={isFa ? 'فاصله تا واماندگی عضلانی' : t('Proximity to failure')}
        icon="gauge"
        tone="blue"
        openLabel={nav ? t('History') : undefined}
        onOpen={nav ? () => nav('/history') : undefined}
        showOpen={Boolean(nav)}
      />

      <div style={{ margin: '4px 0' }}>
        <Segmented
          className="seg-range"
          value={win}
          onChange={setWin}
          options={[
            { value: 30, label: isFa ? '۳۰ روز' : '30d' },
            { value: 90, label: isFa ? '۹۰ روز' : '90d' },
            { value: 365, label: isFa ? 'یک سال' : '1Y' },
            { value: 0, label: isFa ? 'همه' : t('All') }
          ]}
        />
      </div>

      {hasData && (
        <div className="rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
          {/* Headline: the average, with the verdict it can't say on its own */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs text-[var(--label-2)]">{isFa ? 'میانگین شدت' : 'Average effort'}</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-black leading-none tabular-nums text-[var(--label-1)]">
                  {avgShown == null ? '—' : num(avgShown)}
                </span>
                <span className="text-xs font-bold text-[var(--label-3)]">{hd}</span>
              </div>
            </div>
            <span
              className={`card-spec-badge ${avgTone} flex-none`}
              title={`${isFa ? 'محدودهٔ مؤثر' : t('Effective range')}: ${idealLabel}`}
            >
              <span className="card-spec-dot" />
              {avgVerdict}
            </span>
          </div>

          {/* The average on the scale it was measured on: 0 (failure) on the start side,
              the effective band shaded, so "2.4" is a position and not just a number. */}
          {needle != null && (
            <div className="mt-3" dir="ltr">
              <div className="relative h-2 rounded-full bg-[var(--surface-3)]" role="img" aria-label={idealLabel}>
                <div
                  className="absolute inset-y-0 rounded-full"
                  style={{
                    left: '20%',
                    width: `${((HARD_RIR - 1) / 5) * 100}%`,
                    background: 'color-mix(in srgb, var(--green) 26%, transparent)',
                  }}
                />
                <div
                  className="absolute top-1/2 h-3.5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--label-1)]"
                  style={{
                    left: `${needle}%`,
                    boxShadow: '0 0 0 2px var(--surface-2)',
                    transition: 'left .45s cubic-bezier(.16,1,.3,1)',
                  }}
                />
              </div>
              <div className="relative mt-1 h-3 text-[10px] font-semibold text-[var(--label-3)]">
                <span className="absolute start-0 top-0 whitespace-nowrap">{axisStart}</span>
                <span
                  className="absolute top-0 -translate-x-1/2 whitespace-nowrap font-bold text-[var(--green)]"
                  style={{ left: '40%' }}
                >
                  {idealLabel}
                </span>
                <span className="absolute end-0 top-0 whitespace-nowrap">{axisEnd}</span>
              </div>
            </div>
          )}

          {/* Secondary: how much of the work landed in that band */}
          <div className="mt-3 border-t border-[var(--sep)] pt-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--label-2)]">
                <span className="truncate">{isFa ? 'سهم ست‌های پرفشار' : t('Hard sets')}</span>
                <span
                  className="flex-none rounded-md bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--label-2)]"
                  dir="ltr"
                  title={isFa ? 'ست پرفشار: نزدیک واماندگی' : t('Hard set: close to failure')}
                >
                  {hardRule}
                </span>
              </span>
              <span className="flex-none text-base font-black tabular-nums text-[var(--label-1)]">
                {hardPct == null ? '—' : isFa ? toPersianDigits(hardPct) + '٪' : hardPct + '%'}
              </span>
            </div>
            {hardPct != null && (
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${hardPct}%`,
                    background: hardColor,
                    transition: 'width .45s cubic-bezier(.16,1,.3,1)',
                  }}
                />
              </div>
            )}
          </div>

          {/* One plain sentence reading both numbers together */}
          <div className="mt-2.5 text-[11px] leading-relaxed text-[var(--label-2)]">{reading}</div>
        </div>
      )}
      {!hasData ? (
        <div className="card-spec-empty">
          <div className="card-spec-empty-icon yellow">
            <Icon name="gauge" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'ست ارزیابی‌شده‌ای در این بازه نیست' : t('No rated sets in this period.')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa
              ? 'در هنگام ثبت تمرین، میزان RIR یا RPE هر ست را ثبت کنید تا منحنی فشار تمرین رسم گردد.'
              : t('Rate RIR or RPE during your workout sets to map fatigue and effective stimulation.')}
          </div>
        </div>
      ) : (
        <div className="min-w-0 space-y-3">
          {pts.length > 1 && (
            <div className="rounded-2xl bg-orange-500/[0.055] px-3 pt-2.5 pb-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <strong className="text-sm text-[var(--label)]">{isFa ? 'میانگین فشار هفتگی' : 'Weekly effort'}</strong>
                <span className="flex items-center gap-1.5 text-xs text-[var(--label-2)]">
                  {isFa ? 'آخرین هفته' : 'Latest week'}
                  <bdi dir="ltr" className="font-bold tabular-nums text-[var(--label)]">{hd} {num(pts.at(-1).y)}</bdi>
                </span>
              </div>
              <div className="chart">
                <LineChart points={pts} h={114} compactInsets unit={hd} color="var(--orange)" invert={kind === 'rir'} />
              </div>
            </div>
          )}

          <div className="flex items-baseline justify-between gap-2">
            <strong className="text-sm text-[var(--label)]">{isFa ? 'توزیع شدت ست‌ها' : 'Set intensity'}</strong>
            <span className="text-xs font-semibold text-[var(--label-2)]">{num(totalSets)} {isFa ? 'ست' : 'sets'}</span>
          </div>
          <div className="grid grid-cols-[auto_minmax(2rem,1fr)_auto_auto] items-center gap-x-2.5 gap-y-2 text-xs tabular-nums">
            <span className="col-span-2 text-[var(--label-2)]">{kind === 'rir'
              ? (isFa ? 'تکرار باقی‌مانده تا واماندگی' : 'Reps in reserve')
              : (isFa ? 'فشار ادراک‌شده از ۱۰' : 'Perceived effort out of 10')}</span>
            <span className="text-end text-[var(--label-2)]">{isFa ? 'تعداد' : 'Sets'}</span>
            <span className="text-end text-[var(--label-2)]">{isFa ? 'سهم' : 'Share'}</span>
            {hist.map(b => (
              <div key={b.rir} className="contents">
                <bdi dir="ltr" className="font-semibold text-[var(--label)]">{hd} {binLabel(b)}</bdi>
                <div role="meter" aria-label={`${hd} ${binLabel(b)}`} aria-valuemin={0} aria-valuemax={100}
                  aria-valuenow={b.pct * 100} className="h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 ${b.rir === 0 ? 'bg-violet-500' : b.rir <= HARD_RIR ? 'bg-orange-500' : 'bg-slate-400'}`}
                    style={{ width: `${b.pct * 100}%` }} />
                </div>
                <span className="text-end text-[var(--label-2)]">{num(b.n)}</span>
                <span className="text-end font-bold text-[var(--label)]">
                  <bdi dir="ltr">{b.n && b.pct < .005 ? '<' + num(1) : num(Math.round(b.pct * 100))}{isFa ? '٪' : '%'}</bdi>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom AI Coaching Insight */}
      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {isFa
            ? 'بیشتر ست‌های مؤثر برای هایپرتروفی باید در فاصله ۱ الی ۳ تکرار تا واماندگی (RIR 1-3) قرار گیرند تا حداکثر رشد بدون خستگی مفرط سیستم عصبی حاصل شود.'
            : t('Most working sets belong close to failure (RIR 1-3), maximizing mechanical tension while avoiding excessive central nervous system fatigue.')}
        </span>
      </div>
    </div>
  )
}
