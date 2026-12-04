import { useMemo, useState } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { calcNutritionStats } from '../../../../nutrition/lib/nutrition/nutrition.js'

const RANGES = [7, 14, 30]

function useTrend(stats) {
  const [range, setRange] = useState(14)
  const [selectedIso, setSelectedIso] = useState(null)
  const days = stats.days.slice(-range)
  const selected = days.find(day => day.iso === selectedIso) ?? days.at(-1)

  return {
    days, range, selected, select: setSelectedIso,
    changeRange(value) {
      setRange(value)
      setSelectedIso(null)
    },
  }
}

function TrendCard({ title, icon, isFa, format, trend, summary, children }) {
  return (
    <section className="card min-w-0 space-y-3 rounded-2xl p-4 sm:p-5" aria-label={title}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <CardIcon name={icon} tone="blue" size="sm" />
          <h2 className="m-0 min-w-0 text-sm font-extrabold leading-tight text-[var(--label)] sm:text-base">{title}</h2>
        </div>
        <div role="group" aria-label={isFa ? 'بازه زمانی' : 'Date range'} className="inline-flex shrink-0 items-center rounded-full bg-[var(--surface-2)] p-0.5">
          {RANGES.map(range => (
            <button key={range} type="button" aria-pressed={trend.range === range}
              onClick={() => trend.changeRange(range)}
              className="min-h-8 min-w-8 rounded-full px-1 text-xs font-bold tabular-nums text-[var(--label-2)] aria-pressed:bg-blue-500/10 aria-pressed:text-blue-700 dark:aria-pressed:text-blue-300">
              {format(range)}<span className="sr-only"> {isFa ? 'روز' : 'days'}</span>
            </button>
          ))}
        </div>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-2">
        {summary.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-[var(--surface-2)] p-2.5">
            <dt className="text-xs text-[var(--label-2)]">{label}</dt>
            <dd className="m-0 mt-1 text-sm font-bold text-[var(--label)]">{value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </section>
  )
}

function TrendPlot({ trend, values, date, format, unit, isFa, empty, children }) {
  if (!values.some(Boolean)) {
    return <p className="m-0 rounded-xl bg-[var(--surface-2)] px-3 py-5 text-center text-xs text-[var(--label-2)]">{empty}</p>
  }

  const selectedIndex = trend.days.indexOf(trend.selected)
  const selectedValue = values[selectedIndex]
  const describe = value => value ? `${format(value)} ${unit}` : (isFa ? 'بدون ثبت' : 'No entry')

  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-2 text-xs text-[var(--label-2)]" aria-live="polite">
        <span>{date(trend.selected.iso)}</span>
        <strong className="text-[var(--label)]">{describe(selectedValue)}</strong>
      </div>
      {children(trend.days.map((day, index) => ({
        key: day.iso,
        type: 'button',
        'aria-label': `${date(day.iso)}، ${describe(values[index])}`,
        'aria-pressed': index === selectedIndex,
        onClick: () => trend.select(day.iso),
      })))}
      <div className="flex justify-between text-xs text-[var(--label-2)]">
        <span>{date(trend.days[0].iso)}</span>
        <span>{date(trend.days.at(-1).iso)}</span>
      </div>
    </div>
  )
}

function ProteinTrend({ stats, target, isFa, format, date }) {
  const trend = useTrend(stats)
  const values = trend.days.map(day => day.protein)
  const logged = values.filter(Boolean)
  const reached = logged.filter(value => value >= target).length
  const peak = Math.max(target * 1.12, ...values)
  const unit = isFa ? 'گرم' : 'g'

  return (
    <TrendCard title={isFa ? 'روند پروتئین' : 'Protein trend'} icon="apple" {...{ isFa, format, trend }}
      summary={[
        [isFa ? 'میانگین روزهای ثبت' : 'Logged-day average', logged.length ? `${format(logged.reduce((sum, value) => sum + value, 0) / logged.length)} ${unit}` : '—'],
        [isFa ? 'روزهای رسیدن به هدف' : 'Days at goal', `${format(reached)} / ${format(trend.range)}`],
      ]}>
      <p className="m-0 flex items-center gap-2 text-xs text-[var(--label-2)]">
        <span aria-hidden="true" className="w-5 border-t border-dashed border-blue-500" />
        {isFa ? 'هدف روزانه' : 'Daily goal'} {format(target)} {unit}
      </p>
      <TrendPlot {...{ trend, values, date, format, unit, isFa }} empty={isFa ? 'پروتئینی در این بازه ثبت نشده.' : 'No protein logged in this range.'}>
        {buttons => (
          <div className="relative flex h-28 gap-0.5 border-b border-[var(--sep)]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-blue-500/70"
              style={{ bottom: `${target / peak * 100}%` }} />
            {buttons.map(({ key, ...button }, index) => (
              <button key={key} {...button} className="flex min-w-0 flex-1 items-end rounded-t aria-pressed:bg-blue-500/10">
                <span className={`w-full rounded-t ${values[index] >= target ? 'bg-blue-600' : 'bg-blue-400'}`}
                  style={{ height: values[index] ? `${values[index] / peak * 100}%` : 0 }} />
              </button>
            ))}
          </div>
        )}
      </TrendPlot>
    </TrendCard>
  )
}

function CreatineTrend({ stats, target, isFa, format, date }) {
  const trend = useTrend(stats)
  const values = trend.days.map(day => day.creatine)
  const unit = isFa ? 'گرم' : 'g'
  const streak = stats.days.reduce((count, day) => day.creatine >= target ? count + 1 : 0, 0)
  const streakLabel = `${streak === stats.days.length ? '≥' : ''}${format(streak)} ${isFa ? 'روز' : 'days'}`

  return (
    <TrendCard title={isFa ? 'روند کراتین' : 'Creatine trend'} icon="pill" {...{ isFa, format, trend }}
      summary={[
        [isFa ? 'پیوستگی در رسیدن به هدف' : 'Goal streak', streakLabel],
        [isFa ? 'هدف روزانه' : 'Daily goal', `${format(target)} ${unit}`],
      ]}>
      <TrendPlot {...{ trend, values, date, format, unit, isFa }} empty={isFa ? 'کراتینی در این بازه ثبت نشده.' : 'No creatine logged in this range.'}>
        {buttons => (
          <div className="grid grid-cols-7 gap-1">
            {buttons.map(({ key, ...button }, index) => (
              <button key={key} {...button} className={`min-h-9 rounded-lg text-xs font-bold aria-pressed:ring-2 aria-pressed:ring-blue-500 ${values[index] >= target
                ? 'bg-blue-600 text-white' : values[index] ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300' : 'bg-[var(--surface-2)] text-[var(--label-2)]'}`}>
                {values[index] ? format(values[index]) : '·'}
              </button>
            ))}
          </div>
        )}
      </TrendPlot>
    </TrendCard>
  )
}

function VitaminTrend({ stats, isFa, format, date }) {
  const trend = useTrend(stats)
  const values = trend.days.map(day => day.vitaminsCount)
  const logged = values.filter(Boolean).length
  const unit = isFa ? 'مورد' : 'items'

  return (
    <TrendCard title={isFa ? 'روند ویتامین‌ها' : 'Vitamin trend'} icon="pill" {...{ isFa, format, trend }}
      summary={[
        [isFa ? 'روزهای دارای ثبت' : 'Days logged', `${format(logged)} / ${format(trend.range)}`],
        [isFa ? 'مجموع ثبت‌ها' : 'Total entries', format(values.reduce((sum, value) => sum + value, 0))],
      ]}>
      <TrendPlot {...{ trend, values, date, format, unit, isFa }} empty={isFa ? 'ویتامینی در این بازه ثبت نشده.' : 'No vitamins logged in this range.'}>
        {buttons => (
          <div className="grid grid-cols-7 gap-1">
            {buttons.map(({ key, ...button }, index) => (
              <button key={key} {...button} className="grid min-h-9 place-items-center rounded-lg aria-pressed:bg-sky-500/15">
                <span className={`rounded-full ${values[index] ? 'size-3 bg-sky-500' : 'size-1.5 bg-[var(--label-3)] opacity-40'}`} />
              </button>
            ))}
          </div>
        )}
      </TrendPlot>
    </TrendCard>
  )
}

function SupplementTrend({ stats, isFa, format, date }) {
  const trend = useTrend(stats)
  const values = trend.days.map(day => day.supplementsCount)
  const peak = Math.max(...values, 1)
  const unit = isFa ? 'مورد' : 'items'

  return (
    <TrendCard title={isFa ? 'روند مکمل‌های برنامه' : 'Supplement schedule trend'} icon="chart" {...{ isFa, format, trend }}
      summary={[
        [isFa ? 'مجموع ثبت مصرف' : 'Total intake entries', format(values.reduce((sum, value) => sum + value, 0))],
        [isFa ? 'بیشترین ثبت در یک روز' : 'Highest daily count', format(Math.max(...values))],
      ]}>
      <TrendPlot {...{ trend, values, date, format, unit, isFa }} empty={isFa ? 'مصرف مکملی در این بازه ثبت نشده.' : 'No scheduled supplements logged in this range.'}>
        {buttons => (
          <div className="grid max-h-40 gap-1 overflow-y-auto pe-1">
            {[...buttons].reverse().map(({ key, ...button }, index) => {
              const value = values.at(-1 - index)
              return (
                <button key={key} {...button} className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-xs text-[var(--label-2)] aria-pressed:bg-blue-500/10">
                  <span className="w-16 shrink-0 text-start">{date(key)}</span>
                  <span className="h-2 flex-1 rounded-full bg-[var(--surface-2)]">
                    <span className="block h-full rounded-full bg-sky-600" style={{ width: `${value / peak * 100}%` }} />
                  </span>
                  <span className="w-6 text-end font-bold">{value ? format(value) : '—'}</span>
                </button>
              )
            })}
          </div>
        )}
      </TrendPlot>
    </TrendCard>
  )
}

export default function NutritionAnalyticsSection({ nutritionState, targetProtein, targetCreatine = 5, currentIso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const stats = useMemo(
    () => calcNutritionStats(nutritionState, targetProtein, currentIso, 30),
    [nutritionState, targetProtein, currentIso]
  )
  const numberFormat = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 })
  const dateFormat = new Intl.DateTimeFormat(isFa ? 'fa-IR-u-ca-persian' : 'en', {
    day: 'numeric', month: 'short', timeZone: 'UTC',
  })
  const props = { stats, isFa, format: value => numberFormat.format(value), date: iso => dateFormat.format(new Date(iso)) }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <ProteinTrend {...props} target={targetProtein || 160} />
      <CreatineTrend {...props} target={targetCreatine > 0 ? targetCreatine : 5} />
      <VitaminTrend {...props} />
      <SupplementTrend {...props} />
    </div>
  )
}
