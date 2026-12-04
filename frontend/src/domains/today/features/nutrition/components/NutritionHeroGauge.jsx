import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import NutritionProteinTile from '../NutritionProteinTile.jsx'
import NutritionCreatineTile from '../NutritionCreatineTile.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { VITAMIN_CATALOG } from '../../../../nutrition/lib/nutrition/nutrition.js'

export default function NutritionHeroGauge({ targetProtein, targetCreatine, dayLog }) {
  const isFa = baseLang(getLang()) === 'fa'
  const protein = Math.round((dayLog.protein || 0) * 10) / 10
  const creatine = Math.round((dayLog.creatine || 0) * 10) / 10
  const progress = (value, target) => target > 0 ? Math.round(value / target * 100) : 0

  return (
    <section className="card mb-4 rounded-2xl p-4">
      <div className="mb-3 flex items-center gap-2.5">
        <CardIcon name="chart" tone="blue" size="md" />
        <div>
          <h2 className="m-0 text-sm font-extrabold">{isFa ? 'پیشرفت روز انتخاب‌شده' : 'Daily progress'}</h2>
          <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">{isFa ? 'مصرف ثبت‌شده و فاصله تا هدف' : 'Logged intake and what remains'}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <NutritionProteinTile isFa={isFa} tone="blue" showRemaining proteinConsumed={protein} targetProtein={targetProtein} proteinPct={progress(protein, targetProtein)} />
        <NutritionCreatineTile isFa={isFa} tone="blue" showRemaining creatineConsumed={creatine} targetCreatine={targetCreatine} creatinePct={progress(creatine, targetCreatine)} />
      </div>
    </section>
  )
}

export function NutritionVitaminChecklist({
  activeVitamins, vitaminsTaken, onToggleVitamin, onOpenSettings, onAddSupplement,
  legacySupplements = [], supplementsTaken = [], onToggleSupplement, isFuture, children,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const items = VITAMIN_CATALOG.filter(vitamin => activeVitamins.includes(vitamin.id))

  return (
    <section className="card mb-4 rounded-2xl p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <CardIcon name="pill" tone="blue" size="md" />
          <div>
            <h2 className="m-0 text-sm font-extrabold">{isFa ? 'ویتامین‌ها و مکمل‌ها' : 'Vitamins and supplements'}</h2>
            <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">{isFa ? 'چک‌لیست مصرف روزانه' : 'Daily intake checklist'}</p>
          </div>
        </div>
        <button type="button" onClick={onAddSupplement} aria-label={isFa ? 'افزودن مکمل' : 'Add supplement'}
          title={isFa ? 'افزودن مکمل' : 'Add supplement'}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-700 transition-colors hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300">
          <Icon name="plus" size={17} />
        </button>
      </div>
      {items.length === 0 && (
        <button type="button" onClick={onOpenSettings} className="min-h-11 text-xs font-bold text-blue-700 dark:text-blue-300">
          {isFa ? 'انتخاب ویتامین‌ها در تنظیمات' : 'Choose vitamins in settings'}
        </button>
      )}
      <div className="grid grid-cols-2 gap-2">
        {items.map(vitamin => {
          const taken = vitaminsTaken.includes(vitamin.id)
          return (
            <button key={vitamin.id} type="button" aria-pressed={taken} onClick={() => onToggleVitamin(vitamin.id)}
              className={`flex min-h-12 items-center gap-2 rounded-xl border px-2.5 py-2 text-start text-xs ${taken
                ? 'border-blue-500/35 bg-[var(--surface-2)] text-[var(--label)]'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)]'}`}>
              <span aria-hidden="true" className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${taken ? 'border-blue-600 bg-blue-600 text-white' : 'border-[var(--label-2)]'}`}>{taken && '✓'}</span>
              <span className="min-w-0">
                <strong className="block">{vitamin.title}</strong>
                <span className="block text-[var(--label-2)]">{vitamin.dose}</span>
              </span>
            </button>
          )
        })}
        {legacySupplements.map(item => (
          <button key={item.id} type="button" aria-pressed={supplementsTaken.includes(item.id)} disabled={isFuture}
            onClick={() => onToggleSupplement?.(item.id)}
            className="flex min-h-12 items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2 text-start text-xs aria-pressed:border-blue-500/35">
            <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full border border-[var(--label-2)]">
              {supplementsTaken.includes(item.id) && <Icon name="check" size={11} />}
            </span>
            <span className="min-w-0">
              <strong className="block">{item.title}</strong>
              {item.dose && <span className="block text-[var(--label-2)]">{item.dose}</span>}
            </span>
          </button>
        ))}
      </div>
      {children && <div className="mt-2">{children}</div>}
    </section>
  )
}
