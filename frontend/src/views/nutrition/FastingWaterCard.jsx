import { Link } from 'react-router-dom'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { QUICK_WATER_SIZES } from '@domains/nutrition/lib/hydration/hydration-model.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function FastingWaterCard({
  isFa,
  waterMl,
  waterTargetMl,
  waterPct,
  waterDone,
  dayCalories,
  onLogWater,
}) {
  return (
    <section className="card blue mb-4 p-4" data-tone="blue" aria-label={t("Water today")}>
      <CardHeader
        title={t("Water today")}
        icon="droplets"
        tone="blue"
        size="sm"
        className="!mb-3"
        actions={(
          <Link to="/hydration" className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-black text-blue-700 hover:underline dark:text-blue-300">
            <span>{isFa ? 'صفحه آب' : 'Hydration'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </Link>
        )}
      />
      <div className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.06] p-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1 tabular-nums">
            <strong className="text-lg font-black text-[var(--label)]">
              {isFa ? toPersianDigits(waterMl) : waterMl}
            </strong>
            <span className="text-[11px] font-bold text-[var(--label-2)]">
              / {isFa ? toPersianDigits(waterTargetMl) : waterTargetMl} {t("mL")}
            </span>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-black tabular-nums ${
            waterDone
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
          }`}>
            {waterDone ? (isFa ? 'هدف تکمیل شد ✓' : 'Done ✓') : `${isFa ? toPersianDigits(waterPct) : waterPct}%`}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blue-500/15">
          <div
            className={`h-full rounded-full transition-all duration-300 ${waterDone ? 'bg-emerald-500' : 'bg-blue-600'}`}
            style={{ width: `${waterPct}%` }}
          />
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          {QUICK_WATER_SIZES.slice(0, 3).map(size => (
            <button
              key={size.id}
              type="button"
              onClick={() => onLogWater(size.ml, size.id)}
              className="flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-blue-500/25 bg-[var(--surface-card)] px-2 text-xs font-black text-blue-700 transition-colors hover:bg-blue-600 hover:text-white active:scale-95 dark:text-blue-300"
            >
              <Icon name="plus" size={12} />
              <span className="tabular-nums">{isFa ? toPersianDigits(size.ml) : size.ml}ml</span>
            </button>
          ))}
          {waterMl > 0 && (
            <button
              type="button"
              onClick={() => onLogWater(-250, 'undo')}
              aria-label={isFa ? 'کم کردن ۲۵۰ میلی‌لیتر' : 'Remove 250 ml'}
              title={isFa ? 'کم کردن ۲۵۰ میلی‌لیتر' : 'Remove 250 ml'}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-card)] text-[var(--label-2)] transition-colors hover:border-rose-500/40 hover:text-rose-600"
            >
              <Icon name="minus" size={14} />
            </button>
          )}
        </div>
      </div>
      <Link to="/calories" className="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-xl bg-blue-500/10 px-3 text-xs font-bold text-blue-800 dark:text-blue-200">
        <span>{t("Meals today")}</span>
        <span className="tabular-nums text-[11px] font-bold text-[var(--label-2)]">
          {dayCalories != null ? `${isFa ? toPersianDigits(Math.round(dayCalories)) : Math.round(dayCalories)} ${t("kcal")}` : (t("Not logged"))}
        </span>
      </Link>
    </section>
  )
}
