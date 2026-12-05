import CardIcon from '@shared/ui/CardIcon.jsx'
import { fmtHM } from '@domains/nutrition/lib/fasting/fasting.js'

export default function FastingTodaySummary({ entries, now, isFa, onOpenTrends }) {
  const recent = entries.filter(entry => entry.endMs >= now - 7 * 86400000 && entry.endMs <= now)
  const known = recent.filter(entry => entry.metGoal !== null)
  const reached = known.filter(entry => entry.metGoal).length
  const number = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en')

  return (
    <section className="card mb-4 p-4" aria-label={isFa ? 'خلاصه ناشتایی' : 'Fasting summary'}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CardIcon name="chart" tone="blue" size="sm" />
          <h3 className="m-0 text-sm font-black text-[var(--label)]">{isFa ? 'خلاصه ۷ روز گذشته' : 'Last 7 days'}</h3>
        </div>
        <button type="button" onClick={onOpenTrends} className="min-h-9 rounded-xl px-2 text-xs font-bold text-blue-700 hover:bg-blue-500/10 dark:text-blue-300">{isFa ? 'دیدن روند' : 'View trends'}</button>
      </div>
      {recent.length ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            [isFa ? 'ناشتایی' : 'Fasts', number.format(recent.length)],
            [isFa ? 'رسیدن به هدف' : 'Goals met', known.length ? `${number.format(reached)} / ${number.format(known.length)}` : '—'],
            [isFa ? 'آخرین مدت' : 'Latest duration', fmtHM(recent[0].duration, isFa)],
          ].map(([label, value]) => <div key={label} className="min-w-0 rounded-xl bg-blue-500/[0.08] px-2 py-2.5 text-center">
            <span className="block text-[10px] text-[var(--label-2)]">{label}</span>
            <strong className="mt-1 block truncate text-sm font-black text-blue-700 dark:text-blue-300"><bdi>{value}</bdi></strong>
          </div>)}
        </div>
      ) : <p className="mb-0 mt-3 rounded-xl bg-blue-500/[0.06] p-3 text-xs leading-relaxed text-[var(--label-2)]">{isFa ? 'در ۷ روز گذشته ناشتایی پایان‌یافته‌ای ثبت نشده است. می‌توانی ناشتایی قبلی را در بخش روند ثبت کنی.' : 'No completed fast was logged in the last 7 days. You can log an earlier fast in Trends.'}</p>}
    </section>
  )
}
