import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import { getGlp1Schedule, glp1SlotDate } from '../../lib/glp1/glp1-schedule.js'

const dateLabel = value => new Date(value).toLocaleString('fa-IR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function Glp1Journey({ glp1, lastShot }) {
  const now = new Date()
  const { today, next, overdue } = getGlp1Schedule(glp1, now)
  const hasSchedule = Boolean(glp1SlotDate(glp1?.protocol?.scheduleStart))
  const injectedToday = lastShot && isoOf(new Date(lastShot.date)) === isoOf(now)
  const completed = Boolean(today?.completed || injectedToday)
  const due = Boolean((today && !today.completed && today.date <= now) || overdue)
  const lastSite = INJECTION_SITES.find(site => site.id === lastShot?.site)?.labelFa

  if (!hasSchedule && !lastShot) {
    return <div className="rounded-2xl bg-blue-500/[0.07] px-4 py-4">
      <p className="m-0 text-[11px] font-bold text-blue-700 dark:text-blue-300">شروع دوره</p>
      <p className="mb-0 mt-1 text-sm font-black text-(--label)">هنوز برنامهٔ تزریق تنظیم نشده است</p>
      <p className="mb-0 mt-1 text-xs leading-5 text-(--label-2)">زمان و دوز را مشخص کن تا نوبت‌های بعدی اینجا نمایش داده شوند.</p>
    </div>
  }

  return <div className="space-y-3">
    <div className="rounded-2xl bg-blue-500/[0.07] px-4 py-3.5">
      <p className="m-0 text-[11px] font-bold text-blue-700 dark:text-blue-300">وضعیت امروز</p>
      <p className="mb-0 mt-1 text-sm font-black text-(--label)">{completed ? 'تزریق امروز ثبت شده است' : due ? 'نوبت تزریق آمادهٔ ثبت است' : 'برای امروز تزریقی برنامه‌ریزی نشده است'}</p>
    </div>
    {(lastShot || next) && <dl className={`m-0 grid gap-2 ${lastShot && next ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {lastShot && <div className="min-w-0 rounded-xl bg-(--surface-2) p-3"><dt className="text-[11px] text-(--label-2)">آخرین تزریق</dt><dd className="m-0 mt-1 text-xs font-bold leading-5 text-(--label)">{dateLabel(lastShot.date)}{Number(lastShot.doseMg) > 0 ? ` · ${fa(lastShot.doseMg)} میلی‌گرم` : ''}{lastSite ? ` · ${lastSite}` : ''}</dd></div>}
      {next && <div className="min-w-0 rounded-xl bg-(--surface-2) p-3"><dt className="text-[11px] text-(--label-2)">نوبت بعدی</dt><dd className="m-0 mt-1 text-xs font-bold leading-5 text-(--label)">{dateLabel(next.date)}</dd></div>}
    </dl>}
  </div>
}
