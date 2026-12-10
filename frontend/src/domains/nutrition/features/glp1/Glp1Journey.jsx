import { useState } from 'react'
import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import { INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import { getGlp1Schedule, glp1SlotDate } from '../../lib/glp1/glp1-schedule.js'

const dateLabel = value => new Date(value).toLocaleString('fa-IR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })

const dayNumber = value => Date.parse(isoOf(new Date(value))) / 86400000

function timingLabel(value, now) {
  const days = dayNumber(value) - dayNumber(now)
  if (days === 0) return 'امروز'
  return days > 0 ? `${fa(days)} روز مانده` : `${fa(-days)} روز گذشته`
}

function getDailyTip({ completed, due, phase }) {
  if (completed) {
    return {
      text: 'تزریق امروز ثبت شد؛ وعده‌های سبک و پرپروتئین و آب کافی بهترین همراهت در ۲۴ ساعت آینده‌ست.',
      detail: 'پس از تزریق، تخلیهٔ معده آهسته‌تر می‌شود. وعده‌های کوچک، پروتئین کافی و نوشیدن آب منظم از تهوع جلوگیری می‌کند.',
    }
  }
  if (due) {
    return {
      text: 'زمان نوبت تزریقت رسیده؛ بعد از انجام تزریق، زمان و محلش رو ثبت کن تا چرخش موضع دقیق بمونه.',
      detail: 'تغییر محل تزریق بین شکم، ران و بازو در هر نوبت از حساسیت پوستی جلوگیری می‌کند.',
    }
  }
  if (phase === 'peak') {
    return {
      text: 'در اوج اثر دارویی هستی؛ روی پروتئین و آب کافی تمرکز کن تا عضله‌هات حفظ بشن.',
      detail: 'در ۲۴ تا ۴۸ ساعت اول بعد از تزریق، اشتها در کمترین حالت است؛ اولویت با پروتئین و آبرسانی است.',
    }
  }
  if (phase === 'trough') {
    return {
      text: 'نزدیک نوبت بعدی هستی؛ غذاهای پرفیبر و حجیم کمک می‌کنن اشتها راحت‌تر کنترل بشه.',
      detail: 'در روزهای پایانی چرخهٔ هفتگی، بازگشت جزئی اشتها طبیعی است. فیبر و پروتئین کافی تعادل را حفظ می‌کند.',
    }
  }
  return {
    text: 'به روند درمانت ادامه بده؛ ثبات مهم‌تر از سرعته.',
    detail: 'ثبت منظم تزریق، وزن و علائم کمک می‌کند پزشکت بهترین تصمیم را برای ادامه یا تغییر دوز بگیرد.',
  }
}

export default function Glp1Journey({ glp1, lastShot, nextShot, phase }) {
  const [showTipInfo, setShowTipInfo] = useState(false)
  const now = new Date()
  const { today, next, overdue } = getGlp1Schedule(glp1, now)
  const hasSchedule = Boolean(glp1SlotDate(glp1?.protocol?.scheduleStart))
  const injectedToday = lastShot && isoOf(new Date(lastShot.date)) === isoOf(now)
  const completed = Boolean(today?.completed || injectedToday)
  const due = Boolean((today && !today.completed && today.date <= now) || overdue)
  const lastSite = INJECTION_SITES.find(site => site.id === lastShot?.site)?.labelFa
  const upcoming = (today && !completed ? today.date : next?.date) || (!hasSchedule ? nextShot : null)
  const dailyTip = getDailyTip({ completed, due, phase })

  if (!hasSchedule && !lastShot) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl bg-blue-500/[0.07] px-4 py-4">
          <p className="m-0 text-[11px] font-bold text-blue-700 dark:text-blue-300">شروع دوره</p>
          <p className="mb-0 mt-1 text-sm font-black text-(--label)">هنوز برنامهٔ تزریق تنظیم نشده است</p>
          <p className="mb-0 mt-1 text-xs leading-5 text-(--label-2)">زمان و دوز را مشخص کن تا نوبت‌های بعدی اینجا نمایش داده شوند.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-blue-500/[0.07] px-4 py-3.5">
        <p className="m-0 text-[11px] font-bold text-blue-700 dark:text-blue-300">وضعیت امروز</p>
        <p className="mb-0 mt-1 text-sm font-black text-(--label)">
          {completed ? 'تزریق امروز ثبت شده است' : due ? 'نوبت تزریق آمادهٔ ثبت است' : 'برای امروز تزریقی برنامه‌ریزی نشده است'}
        </p>
      </div>

      <dl className="m-0 grid grid-cols-2 gap-2">
        {[
          ['تزریق بعدی', upcoming, 'زمان‌بندی نشده', null],
          ['آخرین تزریق', lastShot?.date, 'ثبت نشده', lastSite],
        ].map(([label, value, empty, site]) => (
          <div className="min-w-0 rounded-xl bg-(--surface-2) p-3 text-center" key={label}>
            <dt className="text-[11px] text-(--label-2)">{label}</dt>
            <dd className="m-0 mt-1 text-xs font-black text-(--label)">{value ? timingLabel(value, now) : empty}</dd>
            {value && <dd className="m-0 mt-1 truncate text-[10.5px] text-(--label-2)">{dateLabel(value)}{site ? ` · ${site}` : ''}</dd>}
          </div>
        ))}
      </dl>

      <div className="border-t border-(--sep) pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Icon name="sparkles" size={14} />
            </span>
            <span className="text-xs font-black text-(--label)">توصیه امروز</span>
            <button
              type="button"
              onClick={() => setShowTipInfo(prev => !prev)}
              aria-expanded={showTipInfo}
              aria-label="توضیح توصیه امروز"
              className="flex size-6 items-center justify-center rounded-full text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
            >
              <Icon name="info" size={13} />
            </button>
          </div>
        </div>
        <p className="mb-0 mt-1.5 text-xs leading-6 text-(--label-2)">{dailyTip.text}</p>
        {showTipInfo && (
          <p className="mb-0 mt-2 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-[11px] leading-5 text-(--label-2)">
            {dailyTip.detail}
          </p>
        )}
      </div>
    </div>
  )
}
