import CardHeader from '@shared/ui/CardHeader.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import { getDoseStepLabel } from '../../lib/glp1/glp1-onboarding.js'
import Glp1WeightCard from './Glp1WeightCard.jsx'

const dateLabel = value => {
  const date = new Date(value?.length === 10 ? `${value}T12:00:00` : value)
  return value && Number.isFinite(+date)
    ? date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'ثبت نشده'
}

const mg = value => `${Number(value).toLocaleString('fa-IR')} میلی‌گرم`
const panel = 'card p-4 sm:p-5'

export default function Glp1TreatmentOverview({
  overview, protocol, weights, unit, date, archivedCourses, onEditShot, onOpenTrends,
}) {
  const { activeDrug, activeInjections, courseProgress, dose, titration } = overview
  const hasStarted = courseProgress.courseStartDate && courseProgress.courseStartDate <= date
  const doseStepText = getDoseStepLabel(dose, activeDrug?.dosesMg, titration, hasStarted)
  const weekValue = protocol?.courseStartUnknown
    ? 'تاریخ دقیقش یادم نیست'
    : (hasStarted && courseProgress.currentWeek > 0 ? `هفته ${fa(courseProgress.currentWeek)}` : 'تاریخ شروع ثبت نشده')
  const totalDose = activeInjections.reduce((sum, shot) => {
    const amount = Number(shot.doseMg)
    return Number.isFinite(amount) && amount > 0 ? sum + amount : sum
  }, 0)

  return (
    <div className="mb-4 grid gap-4">
      <dl className="m-0 grid grid-cols-2 gap-3">
        {[
          ['pill', 'دوز فعلی', Number(dose) > 0 ? mg(dose) : 'تنظیم نشده'],
          ['chart', 'پلهٔ دوز', doseStepText],
        ].map(([icon, label, value]) => (
          <div className={`${panel} flex items-center gap-2`} key={label}>
            <CardIcon name={icon} tone="blue" size="sm" />
            <div className="min-w-0">
              <dt className="text-xs text-(--label-2)">{label}</dt>
              <dd className="m-0 mt-1 text-sm font-bold">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <Glp1WeightCard injections={activeInjections} weights={weights} unit={unit} date={date} />

      <section className={panel}>
        <CardHeader title="مسیر درمان تا امروز" icon="history" tone="blue" size="sm" className="!mb-1" />
        <dl className="m-0 mt-2 divide-y divide-(--sep)">
          {[
            ['تعداد تزریق', `${fa(activeInjections.length)} تزریق`],
            ['مجموع دوز ثبت‌شده', mg(totalDose)],
            ['هفتهٔ درمان', weekValue],
          ].map(([label, value]) => (
            <div className="flex items-center justify-between gap-3 py-2.5 text-xs" key={label}>
              <dt className="text-(--label-2)">{label}</dt>
              <dd className="m-0 text-end font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={panel}>
        <CardHeader
          title="تزریق‌های اخیر"
          icon="pill"
          tone="blue"
          size="sm"
          className="!mb-1"
          actions={activeInjections.length > 0 ? (
            <button type="button" className="min-h-9 text-xs font-bold text-blue-700 dark:text-blue-300" onClick={onOpenTrends}>تاریخچهٔ کامل</button>
          ) : null}
        />
        {activeInjections.length === 0 ? (
          <p className="mb-0 mt-2 text-xs text-(--label-2)">هنوز تزریقی برای داروی فعلی ثبت نشده است.</p>
        ) : (
          <ul className="m-0 list-none divide-y divide-(--sep) p-0">
            {activeInjections.slice(0, 3).map(shot => (
              <li className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs" key={shot.id ?? shot.date}>
                <div>
                  <time className="block font-bold" dateTime={shot.date}>{dateLabel(shot.date)}</time>
                  <span className="text-(--label-2)">{INJECTION_SITES.find(site => site.id === shot.site)?.labelFa || 'محل ثبت نشده'}</span>
                </div>
                <strong>{Number(shot.doseMg) > 0 ? mg(shot.doseMg) : 'دوز ثبت نشده'}</strong>
                {shot.id && <button type="button" aria-label={`ویرایش تزریق ${dateLabel(shot.date)}`} className="min-h-10 rounded-xl bg-(--surface-2) px-3 font-bold" onClick={() => onEditShot(shot)}>ویرایش</button>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {Array.isArray(archivedCourses) && archivedCourses.length > 0 && (
        <details className={panel}>
          <summary className="cursor-pointer text-sm font-black">دوره‌های قبلی ({fa(archivedCourses.length)})</summary>
          <ul className="m-0 mt-2 list-none divide-y divide-(--sep) p-0">
            {archivedCourses.map(course => (
              <li className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs" key={course.id}>
                <div>
                  <strong className="block">{course.drugName || course.courseTitle}</strong>
                  <span className="text-(--label-2)">{dateLabel(course.startDate)} تا {dateLabel(course.archivedAt)}</span>
                </div>
                <span>{fa(course.totalShots ?? course.injections?.length ?? 0)} تزریق</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
