import { useNavigate } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { getTodayRegimen, calculateRegimenDayTotals } from '@domains/nutrition/lib/diet/diet-service.js'

const slots = [
  ['breakfast', 'صبحانه', 'Breakfast'],
  ['lunch', 'ناهار', 'Lunch'],
  ['dinner', 'شام', 'Dinner'],
  ['snack', 'میان‌وعده', 'Snack'],
]

export default function DietRegimenTodayCard({ S, todayISO = localTodayISO() }) {
  const navigate = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const n = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 }).format
  const { regimen, dayName, planTitle, hasPlan, isCoachPrescribed, coachName } = getTodayRegimen(S, todayISO, false)
  const meals = slots.map(([key, fa, en]) => ({
    key,
    label: isFa ? fa : en,
    items: regimen?.meals?.[key] || [],
  })).filter(meal => meal.items.length > 0)
  const kcal = isFa ? 'کیلوکالری' : 'kcal'
  const totals = calculateRegimenDayTotals(regimen)
  const target = regimen?.targetKcal
  const plannedKcal = target || totals.kcal
  const macros = [
    [isFa ? 'پروتئین' : 'Protein', regimen?.proteinGrams],
    [isFa ? 'کربوهیدرات' : 'Carbs', regimen?.carbsGrams],
    [isFa ? 'چربی' : 'Fat', regimen?.fatGrams],
  ].filter(([, value]) => value != null)

  return (
    <section className="mb-4" dir={isFa ? 'rtl' : 'ltr'}>
      <div className="card emerald relative isolate p-4" data-tone="emerald">
        <header className="flex items-center gap-2.5">
          <CardIcon name="clipboard" tone="emerald" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-[var(--label)]">
              {isFa ? 'رژیم غذایی روزانه' : 'Daily Meal Plan'}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">
              {hasPlan
                ? planTitle || (isFa ? 'وعده‌ها و اهداف غذایی امروز' : 'Today’s meals and nutrition targets')
                : (isFa ? 'تنظیم وعده‌ها و هدف کالری برای هفته' : 'Set meals and calorie targets for the week')}
            </p>
          </div>
        </header>
        {regimen && hasPlan ? (
          <>
            <div className="mt-3 rounded-2xl bg-emerald-500/[0.08] p-3">
              <p className="text-xs text-[var(--label-2)]">
                {dayName} · {regimen.isRestDay ? (isFa ? 'روز استراحت' : 'Rest day') : (isFa ? 'روز تمرین' : 'Training day')}
                {isCoachPrescribed && coachName && ` · ${isFa ? 'مربی' : 'Coach'} ${coachName}`}
              </p>
              {plannedKcal > 0 && (
                <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs text-[var(--label-2)]">
                  <strong className="text-2xl tabular-nums text-[var(--label)]">{n(plannedKcal)}</strong>
                  {target
                    ? (isFa ? `${kcal} هدف امروز` : `${kcal} daily target`)
                    : (isFa ? `${kcal} در وعده‌های امروز` : `${kcal} in today’s meals`)}
                </p>
              )}
              {macros.length > 0 && (
                <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--label-2)]">
                  {macros.map(([label, value]) => (
                    <div key={label} className="flex gap-1">
                      <dt>{label}</dt>
                      <dd className="font-bold">{n(value)} {isFa ? 'گرم' : 'g'}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {meals.length > 0 ? (
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {meals.map(({ key, label, items }) => (
                  <li key={key} className="rounded-xl bg-black/[0.035] p-2.5 text-xs dark:bg-white/[0.06]">
                    <p className="font-bold text-[var(--label)]">{label}</p>
                    <p className="mt-1 text-[var(--label-2)]">{n(items.reduce((sum, item) => sum + (Number(item.kcal) || 0), 0))} {kcal}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-[var(--label-2)]">{isFa ? 'برای امروز وعده‌ای در برنامه نیست.' : 'No meals planned for today.'}</p>
            )}
            {regimen.coachNotes && <p className="mt-2 text-xs leading-relaxed text-[var(--label-2)]">{regimen.coachNotes}</p>}
          </>
        ) : (
          <div className="mt-3 rounded-2xl bg-emerald-500/[0.08] p-3 text-xs text-[var(--label-2)]">
            <p className="font-bold text-[var(--label)]">
              {hasPlan
                ? (isFa ? 'برای امروز وعده‌ای در برنامه نیست.' : 'No meals planned for today.')
                : (isFa ? 'هنوز برنامه‌ای تنظیم نشده' : 'No meal plan yet')}
            </p>
            {!hasPlan && <p className="mt-1 leading-relaxed">{isFa ? 'وعده‌ها و هدف کالری‌ات را در برنامهٔ هفتگی تنظیم کن.' : 'Set your meals and calorie target in a weekly plan.'}</p>}
          </div>
        )}
        <button
          type="button"
          onClick={() => navigate('/diet-plan')}
          className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500/10 px-3 text-xs font-extrabold text-emerald-900 after:absolute after:inset-0 hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-emerald-200"
        >
          {hasPlan
            ? (isFa ? 'مشاهدهٔ برنامهٔ غذایی' : 'View meal plan')
            : (isFa ? 'تنظیم و دریافت برنامه رژیم' : 'Set up meal plan')}
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} />
        </button>
      </div>
    </section>
  )
}
