import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { Link } from 'react-router-dom'
import { INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import { getGlp1Schedule } from '../../lib/glp1/glp1-schedule.js'

const dateLabel = value => new Date(value).toLocaleString('fa-IR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const action = 'flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-3 text-xs font-bold text-white'
const row = 'min-w-0 rounded-xl bg-(--surface-card) px-3 py-2 text-xs leading-relaxed'

export default function Glp1Journey({ glp1, lastShot, onShot, onSection, showAction = true }) {
  const now = new Date()
  const date = isoOf(now)
  const { today, next, overdue } = getGlp1Schedule(glp1, now)
  const checkedIn = glp1?.symptoms?.some(entry => entry.date === date)
  const slot = today?.completed ? null : today || overdue
  const injectedToday = lastShot && isoOf(new Date(lastShot.date)) === date
  const section = !glp1?.protocol?.scheduleStart && !checkedIn && !injectedToday ? 'settings' : 'symptoms'
  const sectionLabel = section === 'settings' ? 'ثبت برنامهٔ تجویزشده' : checkedIn ? 'مرور حال امروز' : 'ثبت حال امروز'
  const lastSite = INJECTION_SITES.find(site => site.id === lastShot?.site)?.labelFa

  return (
    <section aria-label="تزریق من" className="space-y-3 text-(--label)">
      <dl className="grid grid-cols-2 gap-2">
        <div className={row}><dt className="mb-1 font-bold text-(--label-2)">قبلاً</dt><dd>{lastShot ? [dateLabel(lastShot.date), Number(lastShot.doseMg) > 0 && fa(lastShot.doseMg) + ' میلی‌گرم', lastSite].filter(Boolean).join(' · ') : 'اولین تزریق هنوز ثبت نشده'}</dd></div>
        <div className={row + ' col-span-2 row-start-1 !bg-blue-500/10'}><dt className="font-bold text-blue-700 dark:text-blue-300">الان</dt><dd className="mt-1 text-base font-black">{(today?.completed || (!slot && injectedToday)) ? 'تزریق امروز ثبت شد' : slot ? (slot.date <= now ? 'نوبت ثبت نشده' : 'امروز نوبت تزریق است') : checkedIn ? 'حال امروز ثبت شده' : 'حال امروز هنوز ثبت نشده'}</dd></div>
        <div className={row}><dt className="mb-1 font-bold text-(--label-2)">بعداً</dt><dd>{next ? dateLabel(next.date) : 'زمان نوبت بعدی مشخص نشده'}</dd></div>
      </dl>
      {showAction && (slot ? <button type="button" className={action + ' w-full'} onClick={() => onShot(slot.key)}>{slot === overdue ? 'ثبت تزریق گذشته' : 'ثبت تزریق'}</button>
        : onSection ? <button type="button" className={action + ' w-full'} onClick={() => onSection(section)}>{sectionLabel}</button>
          : <Link className={action} to="/glp1" state={{ from: 'today', section }}>{sectionLabel}</Link>)}
    </section>
  )
}
