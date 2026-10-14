import { useMemo, useState } from 'react'
import {
  hasEffort, hasEstimableEffort, displayScale, scaleName, toScale, effortSummary, effortWeeks,
  effortHistogram, HARD_RIR, MIN_RATED
} from '../../../../lib/progression/effort.js'
import { anchorsByWorkout, resolveSetRir, LB_TO_KG } from '../../../../lib/progression/recovery.js'
import { effortOf } from '../../../../lib/history/history.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import LineChart from '../../../../components/charts/LineChart.jsx'
import { Segmented } from '../../../../components/ui/controls.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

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
  const estimated = blend && sum.est > 0
  const maxBin = Math.max(1, ...hist.map(b => b.n))
  const pts = weeks.map(w => ({ t: w.t, y: toScale(kind, w.rir), note: t('{0} sets', w.sets) }))
  const binLabel = b => kind === 'rpe' ? (b.tail ? '≤ 6' : String(10 - b.rir)) : (b.tail ? b.rir + '+' : String(b.rir))

  const hardPct = sum.hardPct != null ? Math.round(sum.hardPct * 100) : null
  const hasData = sum.rated > 0 || sum.est > 0

  return (
    <div className="card card-stress card-spec">
      {/* Header */}
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle yellow" style={{ background: 'rgba(234, 179, 8, 0.15)', color: '#eab308' }}>
            <Icon name="gauge" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>
              {isFa ? 'شدت و تلاش تمرینی (RPE / RIR)' : t('Effort')}
            </h2>
            <div className="card-spec-sub">
              {isFa
                ? 'پایش فاصله تا واماندگی عضلانی و ست‌های پرفشار'
                : t('How close to failure your working sets land') + (estimated ? ' · ' + t('estimated') : '')}
            </div>
          </div>
        </div>
        {nav && (
          <button
            className="card-circle-open-btn"
            onClick={() => nav('/history')}
            aria-label={t('History')}
            type="button"
          >
            <span className="sr-only">{t('History')}</span>
            <Icon name="chevronRight" />
          </button>
        )}
      </div>

      {/* Metric Row */}
      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val">
          {sum.avg != null ? (isFa ? toPersianDigits(fmtNum(toScale(kind, sum.avg))) : fmtNum(toScale(kind, sum.avg))) : '–'}
          <span className="card-spec-metric-max"> {hd}</span>
        </div>
        {hardPct != null && (
          <div className="card-spec-badge orange">
            <span className="card-spec-dot" />
            <span>
              {isFa ? `${toPersianDigits(hardPct)}٪ ست پرفشار` : `${hardPct}% hard sets`}
            </span>
          </div>
        )}
      </div>

      <div className="card-spec-metric-desc">
        {estimated
          ? (isFa ? `${toPersianDigits(sum.rated)} ست ثبت‌شده · ${toPersianDigits(sum.est)} ست تخمین‌زده از کل ${toPersianDigits(sum.done)} ست` : t('{0} rated · {1} estimated of {2} sets', sum.rated, sum.est, sum.done))
          : (isFa ? `${toPersianDigits(sum.rated)} از ${toPersianDigits(sum.done)} ست پایان‌یافته ارزیابی شده است` : t('{0} of {1} finished sets rated', sum.rated, sum.done))}
      </div>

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
        <div className="card-spec-chart" style={{ padding: '10px 14px' }}>
          {pts.length > 1 && (
            <div className="mb-3">
              <div className="text-[11px] font-bold text-[var(--label-3)] mb-1">
                {isFa ? 'روند میانگین فشار هفتگی' : t('Week by week')}
              </div>
              <div className="chart">
                <LineChart points={pts} h={120} unit={hd} color="var(--yellow)" invert={kind === 'rir'} />
              </div>
            </div>
          )}

          <div className="text-[11px] font-bold text-[var(--label-3)] mb-1.5 pt-1 border-t border-[var(--sep)]">
            {isFa ? 'توزیع ست‌ها در محدوده واماندگی' : t('Where the sets land')}
          </div>
          <div className="flex flex-col gap-1.5">
            {hist.map(b => (
              <div key={b.rir} className="flex items-center gap-2 text-xs">
                <span className="w-14 text-[var(--label-2)] font-semibold flex-none">
                  {hd} {binLabel(b)}
                </span>
                <div className="flex-1 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round((b.n / maxBin) * 100)}%`,
                      background: b.rir <= HARD_RIR ? 'var(--yellow)' : 'var(--label-3)'
                    }}
                  />
                </div>
                <span className="w-16 text-right font-bold text-[var(--label-1)] flex-none text-[11px]">
                  {b.n ? (isFa ? `${toPersianDigits(b.n)} · ${toPersianDigits(Math.round(b.pct * 100))}٪` : `${b.n} · ${Math.round(b.pct * 100)}%`) : '–'}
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
