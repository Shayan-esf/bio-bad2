import { t } from '@shared/lib/i18n/i18n.js'
import { useMemo, useState } from 'react'
import { fmtHM } from '@domains/nutrition/lib/fasting/fasting.js'
import { fastingHistoryEntries, fastingHistoryReport } from '@domains/nutrition/lib/fasting/fasting-history.js'
import { fastingDay } from '@domains/nutrition/lib/fasting/fasting-plan.js'
import FastingAdherence from './FastingAdherence.jsx'
import FastingWeightTrend from './FastingWeightTrend.jsx'
import FastingWeekStrip from './FastingWeekStrip.jsx'
import FastingLogForm from './FastingLogForm.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

const BLUE = 'text-blue-700 dark:text-blue-300'

export default function FastingHistory({ history, isFa, now, protocolId, onSave, sessions, weights, unit }) {
  const [days, setDays] = useState(30)
  const [selected, setSelected] = useState(null)
  const [metric, setMetric] = useState('duration')
  const [limit, setLimit] = useState(5)
  const entries = useMemo(() => fastingHistoryEntries(history), [history])
  const report = fastingHistoryReport(entries, days, now)
  const { buckets, count, average, goalCount, knownGoals, previous } = report
  const longestAverage = Math.max(1, ...buckets.map(bucket => bucket.average ?? 0))
  const number = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en')
  const date = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { month: 'short', day: 'numeric' })
  const day = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { weekday: 'short' })
  const fullDate = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { dateStyle: 'medium' })
  const clock = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  const period = bucket => bucket.from === bucket.to ? date.format(bucket.from) : [date.format(bucket.from), date.format(bucket.to)].join(' – ')
  const focused = buckets.find(bucket => bucket.from === selected)
  const durationMetric = metric === 'duration'
  const percent = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { style: 'percent' })
  const bucketRatio = bucket => durationMetric
    ? bucket.average === null ? null : bucket.average / longestAverage
    : bucket.knownGoals ? bucket.goalCount / bucket.knownGoals : null
  const chartValue = bucket => bucketRatio(bucket) === null ? '–'
    : durationMetric ? fmtHM(bucket.average, isFa) : percent.format(bucketRatio(bucket))
  const goalRate = knownGoals ? Math.round(goalCount / knownGoals * 100) : null

  return (
    <>
      <FastingWeekStrip entries={entries} sessions={sessions} now={now} isFa={isFa} />
      <section className="card mb-4 p-4" aria-label={t("Fasting trends")}>
        <CardHeader title={t("Fasting trends")} icon="timer" tone="blue" size="sm" className="!mb-3" />
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-blue-500/[0.07] p-1" role="group" aria-label={t("Reporting period")}>
          {[7, 30, 90].map(range => (
            <button
              key={range}
              type="button"
              aria-pressed={range === days}
              onClick={() => { setDays(range); setSelected(null) }}
              className={`min-h-10 cursor-pointer rounded-xl px-2 text-xs font-black transition-colors ${
                range === days
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-[var(--label-2)] hover:bg-blue-500/10'
              }`}
            >
              {number.format(range)} {t("days")}
            </button>
          ))}
        </div>

        {count > 0 ? (
          <>
            <dl className="my-4 grid grid-cols-3 gap-2">
              {[
                [t("Logged fasts"), number.format(count)],
                [t("Average time"), fmtHM(average, isFa)],
                [t("Goal rate"), goalRate == null ? '—' : percent.format(goalRate / 100)],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0 rounded-xl bg-blue-500/10 px-1 py-2.5 text-center">
                  <dt className="text-[11px] text-[var(--label-2)]">{label}</dt>
                  <dd className={`m-0 mt-1 text-base font-black ${BLUE}`}><bdi>{value}</bdi></dd>
                </div>
              ))}
            </dl>
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-blue-500/[0.07] p-1" role="group" aria-label={t("Chart metric")}>
              <button
                type="button"
                aria-pressed={durationMetric}
                onClick={() => setMetric('duration')}
                className={`min-h-10 cursor-pointer rounded-xl px-2 text-xs font-black transition-colors ${
                  durationMetric
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-[var(--label-2)] hover:bg-blue-500/10'
                }`}
              >
                {t("Average time")}
              </button>
              <button
                type="button"
                aria-pressed={!durationMetric}
                disabled={knownGoals === 0}
                title={knownGoals === 0 ? (t("No target was saved for these fasts")) : undefined}
                onClick={() => setMetric('goals')}
                className={`min-h-10 rounded-xl px-2 text-xs font-black transition-colors ${
                  knownGoals === 0
                    ? 'cursor-not-allowed text-[var(--label-3)] opacity-50'
                    : !durationMetric
                      ? 'cursor-pointer bg-blue-700 text-white shadow-sm'
                      : 'cursor-pointer text-[var(--label-2)] hover:bg-blue-500/10'
                }`}
              >
                {t("Goal rate")}
              </button>
            </div>
            <div className="mt-2 flex gap-1">
              {buckets.map(bucket => (
                <button key={bucket.from} type="button" aria-pressed={focused === bucket}
                  aria-label={`${period(bucket)}، ${chartValue(bucket)}`}
                  onClick={() => setSelected(bucket.from)}
                  className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-0.5 pb-1 pt-2 hover:bg-blue-500/10 focus-visible:outline-blue-500 ${focused === bucket ? 'bg-blue-500/15' : ''}`}
                >
                  <span className={`text-[10px] font-bold tabular-nums ${BLUE}`} dir="ltr">{chartValue(bucket)}</span>
                  <span aria-hidden="true" className="flex h-20 w-2/3 max-w-9 items-end rounded-t-md bg-blue-500/10">
                    {bucketRatio(bucket) > 0 && <span className="w-full rounded-t-md bg-blue-600 dark:bg-blue-400" style={{ height: Math.max(3, bucketRatio(bucket) * 100) + '%' }} />}
                  </span>
                  <span className="max-w-full truncate text-[10px] text-[var(--label-2)]">{days === 7 ? day.format(bucket.from) : date.format(bucket.from)}</span>
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-xl bg-blue-500/10 p-3 text-xs leading-relaxed" aria-live="polite">
              {focused ? (
                <>
                  <strong className={BLUE}>{period(focused)}</strong>
                  <p className="mb-0 mt-1">{isFa ? `${number.format(focused.count)} جلسه ثبت شد` : `${number.format(focused.count)} logged`}
                    {focused.knownGoals > 0 && (isFa ? ` · ${number.format(focused.goalCount)} از ${number.format(focused.knownGoals)} جلسه به هدف رسید` : ` · ${focused.goalCount} of ${focused.knownGoals} reached goal`)}
                  </p>
                </>
              ) : (
                <>
                  <strong className={BLUE}>{t("Previous period")}</strong>
                  <p className="mb-0 mt-1">
                    {previous.count
                      ? (isFa ? `دوره قبل ${number.format(previous.count)} جلسه با میانگین ${fmtHM(previous.average, isFa)} ثبت شد.` : `The previous period had ${previous.count} fasts averaging ${fmtHM(previous.average, isFa)}.`)
                      : (t("No fasts were logged in the previous period."))}
                  </p>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="mt-3 rounded-xl bg-blue-500/10 p-3 text-xs text-[var(--label-2)]">
            <p className="m-0">{entries.length
              ? (t("No fasts in this period. Older entries remain in the history below."))
              : (t("No completed fasts yet. Trends appear after your first logged fast."))}</p>
            {entries.length > 0 && days < 90 && <button type="button" onClick={() => { setDays(90); setSelected(null) }} className="mt-2 min-h-9 font-bold text-blue-700 dark:text-blue-300">{t("Show 90 days")}</button>}
          </div>
        )}
      </section>

      <FastingAdherence sessions={sessions.filter(session => session.day >= fastingDay(buckets[0].from) && session.day <= fastingDay(now))}
        days={days} goalCount={goalCount} knownGoals={knownGoals} isFa={isFa} />
      <FastingWeightTrend weights={weights} unit={unit} from={buckets[0].from} to={now} days={days} isFa={isFa} hasFasts={count > 0} />

      <section className="card mb-4 p-4">
        <CardHeader title={t("Fasting history")} icon="history" tone="blue" size="sm" className="!mb-1" />
        {onSave && <FastingLogForm isFa={isFa} protocolId={protocolId} onSave={onSave} />}
        {entries.length === 0 ? (
          <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">{t("End your first fast to see its duration and result here.")}</p>
        ) : (
          <ul className="m-0 mt-2 list-none p-0">
            {entries.slice(0, limit).map(entry => (
              <li key={`${entry.startMs}-${entry.endMs}`} className="flex justify-between gap-2 border-b border-blue-500/15 py-3 text-xs">
                <div>
                  <div className="font-bold">{fullDate.format(entry.endMs)}</div>
                  <div className="mt-1 text-[var(--label-2)]">{clock.format(entry.startMs)} – {clock.format(entry.endMs)}</div>
                </div>
                <div className="shrink-0 text-end">
                  <bdi dir="ltr" className={`font-black ${BLUE}`}>{fmtHM(entry.duration, isFa)}</bdi>
                  <div className="mt-1 text-[var(--label-2)]">
                    {entry.metGoal === null
                      ? (t("No goal recorded"))
                      : entry.metGoal ? (t("Goal reached")) : (t("Ended before goal"))}
                    {entry.protocol && (isFa ? ` · هدف ${number.format(entry.protocol.fastHours)} ساعت` : ` · ${entry.protocol.fastHours}h goal`)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {entries.length > limit && (
          <button type="button" onClick={() => setLimit(limit + 10)} className={`mt-3 min-h-11 w-full rounded-xl bg-blue-500/10 text-xs font-bold ${BLUE}`}>
            {t("Show more fasts")}
          </button>
        )}
      </section>
    </>
  )
}
