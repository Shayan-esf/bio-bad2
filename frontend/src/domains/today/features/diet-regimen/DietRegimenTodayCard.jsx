import CareFacts from '../CareFacts.jsx'
import MacroIllustration from '../calories/MacroIllustration.jsx'
import { CardHeader } from '@shared/ui'
import { useNavigate } from 'react-router-dom'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { getTodayRegimen, calculateRegimenDayTotals } from '@domains/nutrition/lib/diet/diet-service.js'

const slotKeys = ['breakfast', 'lunch', 'dinner', 'snack']

export default function DietRegimenTodayCard({ S, todayISO = localTodayISO(), visual }) {
  const navigate = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const n = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 }).format
  const { regimen, dayName, planTitle, hasPlan } = getTodayRegimen(S, todayISO, false)
  const mealCount = slotKeys.filter(key => (regimen?.meals?.[key] || []).length > 0).length
  const kcal = t("kcal")
  const totals = calculateRegimenDayTotals(regimen)
  const plannedKcal = regimen?.targetKcal || totals.kcal
  const dayType = regimen?.isRestDay
    ? (t("Rest day"))
    : (t("Training day"))
  const macros = [
    [t("Protein"), regimen?.proteinGrams, 'protein'],
    [t("Carbs"), regimen?.carbsGrams, 'carbs'],
    [t("Fat"), regimen?.fatGrams, 'fat'],
  ].filter(([, value]) => value != null)
  const subtitle = hasPlan
    ? (planTitle ? `${planTitle} · ${dayName}` : `${dayName} · ${dayType}`)
    : (t("Set weekly meals and calorie target"))
  const summaryMeta = [
    mealCount > 0 ? (isFa ? `${n(mealCount)} وعده` : `${mealCount} ${mealCount === 1 ? 'meal' : 'meals'}`) : null,
    planTitle ? dayType : null,
  ].filter(Boolean).join(' · ')

  return (
    <section className="mb-4" dir={isFa ? 'rtl' : 'ltr'}>
      <div className="card emerald relative isolate overflow-hidden p-4" data-tone="emerald">
        <CardHeader
          title={t("Meal Plan")}
          subtitle={subtitle}
          icon="clipboard"
          tone="emerald"
          openLabel={hasPlan
            ? (t("View meal plan"))
            : (t("Set up meal plan"))}
          onOpen={() => navigate('/diet-plan')}
        />
        {regimen && hasPlan ? (
          <div className="care-meal mt-3 rounded-2xl bg-emerald-500/[0.08] p-3">
            {visual}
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
                {t("No meals planned for today.")}
              </p>
            )}
            {macros.length > 0 && (visual ? (
              <CareFacts items={macros.map(([label, value, id]) => ({
                id, label: isFa ? `${label} (گرم)` : `${label} (g)`,
                icon: <MacroIllustration kind={id} />, value: n(value),
              }))} />
            ) : (
              <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 border-t border-emerald-500/15 pt-2 text-xs tabular-nums text-[var(--label-2)]">
                {macros.map(([label, value]) => (
                  <div key={label} className="flex gap-1">
                    <dt>{label}</dt>
                    <dd className="font-bold text-[var(--label)]">{n(value)} {t("g")}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        ) : (
          <div className="care-meal mt-3 rounded-2xl bg-emerald-500/[0.08] px-3 py-2.5 text-xs text-[var(--label-2)]">
            {visual}
            <p className="font-semibold text-[var(--label)]">
              {hasPlan
                ? (t("No meals planned for today."))
                : (t("No meal plan yet"))}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
