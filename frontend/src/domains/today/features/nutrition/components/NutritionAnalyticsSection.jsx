import { useEffect, useMemo, useState } from 'react'
import { api } from '@shared/api/api.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useStore } from '@store/core/useStore.js'
import { calcNutritionStats } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { computeRoutineAdherence } from '@domains/nutrition/lib/medication/adherence.js'
import { localIntakeRange, localReminders } from '@domains/nutrition/lib/medication/local-routine.js'

const RANGES = [7, 14, 30]

const SLOT_LABELS = {
  morning: ['صبح', 'Morning'],
  noon: ['ظهر', 'Noon'],
  evening: ['عصر', 'Evening'],
  night: ['شب', 'Night'],
  anytime: ['بدون ساعت', 'Anytime'],
}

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

function useRoutineIntakeHistory(fromIso, toIso) {
  const account = useStore(state => state.user?.id)
  const isGhost = useStore(state => state.isGhost)
  const access = isGhost ? 'ghost' : account ? 'owner' : 'guest'
  const [routineData, setRoutineData] = useState({ items: [], takenByDate: {}, loaded: false })

  useEffect(() => {
    if (!fromIso || !toIso) return
    if (access === 'ghost') {
      setRoutineData({ items: [], takenByDate: {}, loaded: true })
      return
    }
    if (access === 'guest') {
      setRoutineData({
        items: localReminders(),
        takenByDate: localIntakeRange(fromIso, toIso),
        loaded: true,
      })
      return
    }
    let active = true
    const qs = `from=${encodeURIComponent(fromIso)}&to=${encodeURIComponent(toIso)}`
    api(`/api/medications/intake?${qs}`, { timeout: 8000 })
      .then(result => {
        if (!active) return
        setRoutineData({
          items: Array.isArray(result?.items) ? result.items : [],
          takenByDate: result?.takenByDate && typeof result.takenByDate === 'object' ? result.takenByDate : {},
          loaded: true,
        })
      })
      .catch(() => {
        if (active) setRoutineData({ items: [], takenByDate: {}, loaded: true })
      })
    return () => { active = false }
  }, [access, account, fromIso, toIso])

  return routineData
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

function RoutineAdherenceTrend({
  title,
  icon,
  kind,
  stats,
  routineData,
  legacyCountsByDate,
  todayIso,
  isFa,
  format,
  date,
  emptyText,
}) {
  const trend = useTrend(stats)
  const dates = useMemo(() => trend.days.map(day => day.iso), [trend.days])
  const adherence = useMemo(() => computeRoutineAdherence({
    dates,
    items: routineData.items,
    takenByDate: routineData.takenByDate,
    kind,
    todayIso,
    legacyCountsByDate,
  }), [dates, routineData.items, routineData.takenByDate, kind, todayIso, legacyCountsByDate])

  const hasAnyData = adherence.totalScheduled > 0 || adherence.totalTaken > 0
  const selectedIndex = Math.max(0, trend.days.indexOf(trend.selected))
  const selectedDay = adherence.days[selectedIndex] || adherence.days.at(-1)
  const peakTaken = Math.max(...adherence.days.map(day => day.taken), 1)
  const percentText = value => isFa ? `${format(value)}٪` : `${format(value)}%`
  const timeText = time => (isFa ? toPersianDigits(time) : time)
  const slotLabel = slot => (SLOT_LABELS[slot] || SLOT_LABELS.anytime)[isFa ? 0 : 1]

  const describeDay = day => {
    if (!day) return isFa ? 'بدون ثبت' : 'No entry'
    if (day.scheduled > 0) {
      return isFa
        ? `${format(day.taken)} از ${format(day.scheduled)} (${percentText(day.pct)})`
        : `${format(day.taken)} / ${format(day.scheduled)} (${percentText(day.pct)})`
    }
    if (day.taken > 0) {
      return isFa ? `${format(day.taken)} مورد` : `${format(day.taken)} items`
    }
    return isFa ? 'بدون ثبت' : 'No entry'
  }

  const summary = adherence.totalScheduled > 0
    ? [
        [isFa ? 'درصد پایبندی' : 'Adherence rate', percentText(adherence.adherencePct)],
        [isFa ? 'مصرف‌شده از برنامه' : 'Taken / Scheduled', `${format(adherence.totalTaken)} / ${format(adherence.totalScheduled)}`],
      ]
    : [
        [isFa ? 'درصد پایبندی' : 'Adherence rate', '—'],
        [isFa ? 'مجموع ثبت مصرف' : 'Total intake entries', format(adherence.totalTaken)],
      ]

  return (
    <TrendCard title={title} icon={icon} {...{ isFa, format, trend }} summary={summary}>
      {!hasAnyData ? (
        <p className="m-0 rounded-xl bg-[var(--surface-2)] px-3 py-5 text-center text-xs text-[var(--label-2)]">
          {emptyText}
        </p>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between gap-2 text-xs text-[var(--label-2)]" aria-live="polite">
              <span>{date(selectedDay.iso)}</span>
              <strong className="text-[var(--label)]">{describeDay(selectedDay)}</strong>
            </div>
            <div className="flex h-24 gap-0.5 border-b border-[var(--sep)]">
              {adherence.days.map((day, index) => {
                const heightPct = day.scheduled > 0
                  ? day.pct
                  : day.taken > 0 ? Math.round((day.taken / peakTaken) * 100) : 0
                const barColor = day.scheduled > 0
                  ? (day.pct >= 100 ? 'bg-blue-600' : day.pct > 0 ? 'bg-blue-400' : 'bg-[var(--sep)]')
                  : 'bg-sky-500'
                const minStub = day.scheduled > 0 && day.pct === 0
                return (
                  <button
                    key={day.iso}
                    type="button"
                    aria-label={`${date(day.iso)}، ${describeDay(day)}`}
                    aria-pressed={index === selectedIndex}
                    onClick={() => trend.select(day.iso)}
                    className="flex min-w-0 flex-1 items-end rounded-t aria-pressed:bg-blue-500/10"
                  >
                    <span
                      className={`w-full rounded-t ${barColor}`}
                      style={{ height: minStub ? '4px' : heightPct ? `${heightPct}%` : 0 }}
                    />
                  </button>
                )
              })}
            </div>
            <div className="flex justify-between text-xs text-[var(--label-2)]">
              <span>{date(adherence.days[0].iso)}</span>
              <span>{date(adherence.days.at(-1).iso)}</span>
            </div>
          </div>

          {adherence.mostMissed.length > 0 ? (
            <div className="space-y-1.5 border-t border-[var(--sep)] pt-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h3 className="m-0 text-xs font-extrabold text-[var(--label)]">
                  {isFa ? 'بیشترین فراموشی' : 'Most missed'}
                </h3>
                {adherence.topMissedSlot && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    {isFa
                      ? `بیشترین فراموشی: وعدهٔ ${slotLabel(adherence.topMissedSlot.slot)}`
                      : `Most missed slot: ${slotLabel(adherence.topMissedSlot.slot)}`}
                  </span>
                )}
              </div>
              <ul className="m-0 list-none space-y-1.5 p-0">
                {adherence.mostMissed.slice(0, 3).map(item => (
                  <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-2)] px-2.5 py-2 text-xs">
                    <div className="min-w-0">
                      <p dir="auto" className="m-0 truncate font-bold text-[var(--label)]">{item.name}</p>
                      <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                        {slotLabel(item.bucket)}{item.time ? ` · ${timeText(item.time)}` : ''}
                      </p>
                    </div>
                    <div className="shrink-0 text-end">
                      <span className="block font-bold text-amber-700 dark:text-amber-300">
                        {isFa
                          ? `${format(item.missed)} از ${format(item.scheduled)} نوبت`
                          : `${format(item.missed)} / ${format(item.scheduled)} missed`}
                      </span>
                      <span className="block text-[11px] text-[var(--label-2)]">
                        {percentText(item.missRate)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : adherence.totalScheduled > 0 ? (
            <p className="m-0 rounded-xl bg-blue-500/5 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
              {isFa ? 'در این بازه هیچ نوبتی فراموش نشده است.' : 'No scheduled doses missed in this range.'}
            </p>
          ) : null}
        </div>
      )}
    </TrendCard>
  )
}

export default function NutritionAnalyticsSection({ nutritionState, targetProtein, targetCreatine = 5, currentIso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const today = todayISO()
  const stats = useMemo(
    () => calcNutritionStats(nutritionState, targetProtein, currentIso, 30),
    [nutritionState, targetProtein, currentIso]
  )
  const fromIso = stats.days[0]?.iso
  const toIso = stats.days.at(-1)?.iso
  const routineData = useRoutineIntakeHistory(fromIso, toIso)

  const legacySupplementCounts = useMemo(() => {
    const map = {}
    for (const day of stats.days) {
      const count = (day.vitaminsCount || 0) + (day.supplementsCount || 0)
      if (count > 0) map[day.iso] = count
    }
    return map
  }, [stats.days])

  const numberFormat = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 })
  const dateFormat = new Intl.DateTimeFormat(isFa ? 'fa-IR-u-ca-persian' : 'en', {
    day: 'numeric', month: 'short', timeZone: 'UTC',
  })
  const props = { stats, isFa, format: value => numberFormat.format(value), date: iso => dateFormat.format(new Date(iso)) }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <ProteinTrend {...props} target={targetProtein || 160} />
      <CreatineTrend {...props} target={targetCreatine > 0 ? targetCreatine : 5} />
      <RoutineAdherenceTrend
        {...props}
        title={isFa ? 'پایبندی مکمل‌ها و ویتامین‌ها' : 'Supplement adherence'}
        icon="pill"
        kind="supplement"
        routineData={routineData}
        legacyCountsByDate={legacySupplementCounts}
        todayIso={today}
        emptyText={isFa ? 'مکملی در برنامه یا مصرف این بازه ثبت نشده.' : 'No scheduled supplements or intake logged in this range.'}
      />
      <RoutineAdherenceTrend
        {...props}
        title={isFa ? 'پایبندی داروهای روزانه' : 'Medication adherence'}
        icon="bell"
        kind="medication"
        routineData={routineData}
        legacyCountsByDate={null}
        todayIso={today}
        emptyText={isFa ? 'دارویی در برنامه یا مصرف این بازه ثبت نشده.' : 'No scheduled medications or intake logged in this range.'}
      />
    </div>
  )
}
