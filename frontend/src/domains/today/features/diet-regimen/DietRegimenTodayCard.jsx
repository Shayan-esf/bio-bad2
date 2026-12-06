import { CardOpenButton } from '@shared/ui'
import { useNavigate } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { getTodayRegimen, calculateRegimenDayTotals } from '@domains/nutrition/lib/diet/diet-service.js'

const slotKeys = ['breakfast', 'lunch', 'dinner', 'snack']

export default function DietRegimenTodayCard({ S, todayISO = localTodayISO() }) {
  const navigate = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const n = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 }).format
  const { regimen, dayName, planTitle, hasPlan } = getTodayRegimen(S, todayISO, false)
  const mealCount = slotKeys.filter(key => (regimen?.meals?.[key] || []).length > 0).length
  const kcal = isFa ? 'کیلوکالری' : 'kcal'
  const totals = calculateRegimenDayTotals(regimen)
  const plannedKcal = regimen?.targetKcal || totals.kcal
  const dayType = regimen?.isRestDay
    ? (isFa ? 'روز استراحت' : 'Rest day')
    : (isFa ? 'روز تمرین' : 'Training day')
  const macros = [
    [isFa ? 'پروتئین' : 'Protein', regimen?.proteinGrams],
    [isFa ? 'کربوهیدرات' : 'Carbs', regimen?.carbsGrams],
    [isFa ? 'چربی' : 'Fat', regimen?.fatGrams],
  ].filter(([, value]) => value != null)
  const subtitle = hasPlan
    ? (planTitle ? `${planTitle} · ${dayName}` : `${dayName} · ${dayType}`)
    : (isFa ? 'تنظیم وعده‌ها و هدف کالری هفته' : 'Set weekly meals and calorie target')
  const summaryMeta = [
    mealCount > 0 ? (isFa ? `${n(mealCount)} وعده` : `${mealCount} ${mealCount === 1 ? 'meal' : 'meals'}`) : null,
    planTitle ? dayType : null,
  ].filter(Boolean).join(' · ')

  return (
    <section className="mb-4" dir={isFa ? 'rtl' : 'ltr'}>
      <div className="card emerald relative isolate p-4" data-tone="emerald">
        <header className="flex items-center justify-between gap-2.5">
          <CardIcon name="clipboard" tone="emerald" size="md" />
          <div className="min-w-0 flex-1 text-start">
            <h3 className="text-start text-sm font-extrabold text-[var(--label)]">
              {isFa ? 'رژیم غذایی روزانه' : 'Daily Meal Plan'}
            </h3>
            <p className="mt-0.5 truncate text-start text-xs text-[var(--label-2)]">
              {subtitle}
            </p>
          </div>
          <CardOpenButton
            size="sm"
            label={hasPlan
              ? (isFa ? 'مشاهده برنامه غذایی' : 'View meal plan')
              : (isFa ? 'تنظیم و دریافت برنامه رژیم' : 'Set up meal plan')}
            onClick={() => navigate('/diet-plan')}
          />
        </header>
        {regimen && hasPlan ? (
          <div className="mt-3 rounded-2xl bg-emerald-500/[0.08] p-3">
            {plannedKcal > 0 ? (
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="flex items-baseline gap-1.5 text-xs text-[var(--label-2)]">
                  <strong className="text-2xl font-black leading-none tabular-nums text-[var(--label)]">
                    {n(plannedKcal)}
                  </strong>
                  <span>{kcal}</span>
                </p>
                {summaryMeta && (
                  <span className="text-xs font-medium text-[var(--label-2)]">{summaryMeta}</span>
                )}
              </div>
            ) : (
              <p className="text-xs text-[var(--label-2)]">
                {isFa ? 'برای امروز وعده‌ای در برنامه نیست.' : 'No meals planned for today.'}
              </p>
            )}
            {macros.length > 0 && (
              <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 border-t border-emerald-500/15 pt-2 text-xs tabular-nums text-[var(--label-2)]">
                {macros.map(([label, value]) => (
                  <div key={label} className="flex gap-1">
                    <dt>{label}</dt>
                    <dd className="font-bold text-[var(--label)]">{n(value)} {isFa ? 'گرم' : 'g'}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ) : (
          <div className="mt-3 rounded-2xl bg-emerald-500/[0.08] px-3 py-2.5 text-xs text-[var(--label-2)]">
            <p className="font-semibold text-[var(--label)]">
              {hasPlan
                ? (isFa ? 'برای امروز وعده‌ای در برنامه نیست.' : 'No meals planned for today.')
                : (isFa ? 'هنوز برنامه‌ای تنظیم نشده' : 'No meal plan yet')}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
