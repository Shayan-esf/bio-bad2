import { t } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { bwDeltaColor, bwSheet, goalSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import LineChart from '../../../../components/charts/LineChart.jsx'

// One biometric tile: theme-aware icon squircle, badge, hero value + unit, and descriptive label.
function MetricTile({ tone, icon, badge, value, unit, label, sub }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[var(--surface)] p-4 shadow-xs flex flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className={`card-icon-squircle ${tone} flex-none`} style={{ width: 38, height: 38, borderRadius: 12 }}>
          <Icon name={icon} style={{ fontSize: 16 }} />
        </span>
        <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--label-2)] border border-black/5 dark:border-white/5">
          {badge}
        </span>
      </div>

      <div>
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-[22px] font-black tabular-nums tracking-tight text-[var(--label)] leading-none">
            {value}
          </span>
          <span className="text-xs font-semibold text-[var(--label-3)]">
            {unit}
          </span>
        </div>
        <p className="mt-1.5 text-xs font-bold text-[var(--label)] truncate">{label}</p>
        {sub && <p className="text-[10.5px] text-[var(--label-3)] mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  )
}

export default function DailyStatsCards({ S, nav, thisWeekStats, bwPoints, bw, delta }) {
  const setsCount = thisWeekStats?.sets || 0
  const volCount = Math.round(thisWeekStats?.volume || 0)

  return (
    <div className="flex flex-col gap-4 mb-4">
      {/* 2-Column Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricTile
          tone="blue"
          icon="dumbbell"
          badge="این هفته"
          value={toPersianDigits(setsCount)}
          unit="ست"
          label="ست‌های تمرین‌شده"
          sub="مجموع ست‌های ثبت‌شده"
        />
        <MetricTile
          tone="green"
          icon="flame"
          badge="تناژ کل"
          value={toPersianDigits(volCount > 0 ? volCount.toLocaleString('fa-IR') : '۰')}
          unit={S.unit || 'kg'}
          label="حجم تمرینی هفته"
          sub="کل تناژ جابه‌جاشده"
        />
      </div>

      {/* Bodyweight Trend Card */}
      <section className="card card-energy">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="card-icon-squircle peach flex-none">
              <Icon name="scale" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold tracking-tight text-[var(--label)] m-0">
                تغییرات وزن بدن
              </h2>
              <div className="mt-1 flex items-center gap-2 text-xs text-[var(--label-2)]">
                <span className="font-bold text-[var(--label)]">
                  {bw ? `${toPersianDigits(fmtNum(bw.w))} ${S.unit || 'kg'}` : 'ثبت منظم وزن'}
                </span>
                {delta !== null && bw && (
                  <span className="font-bold" style={{ color: bwDeltaColor(delta, bw.w) }}>
                    ({delta > 0 ? '+' : ''}{toPersianDigits(fmtNum(delta))})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-none items-center gap-2">
            <button
              className="iconbtn sm hover:bg-[var(--surface-3)] transition-colors"
              onClick={goalSheet}
              title={t('Goal')}
              aria-label={t('Goal')}
            >
              <Icon name="target" />
            </button>
            <button
              className="iconbtn sm hover:bg-[var(--surface-3)] transition-colors"
              onClick={bwSheet}
              title={t('Log')}
              aria-label={t('Log')}
            >
              <Icon name="plus" />
            </button>
          </div>
        </div>

        {bwPoints.length > 1 ? (
          <div className="chart pt-1" style={{ height: 115 }}>
            <LineChart points={bwPoints} h={115} unit={S.unit} goal={S.targetW} />
          </div>
        ) : (
          <div className="py-4 text-center text-xs text-[var(--label-3)] leading-relaxed bg-[var(--surface-2)] rounded-2xl border border-black/5 dark:border-white/5 my-1">
            {bwPoints.length === 1
              ? 'یک وزن ثبت شده؛ برای نمایش نمودار تغییرات، وزن جدید خود را ثبت کنید.'
              : 'هنوز وزنی ثبت نشده است؛ با ثبت وزن، روند نوسانات را در نمودار پایش کنید.'}
          </div>
        )}
      </section>
    </div>
  )
}
