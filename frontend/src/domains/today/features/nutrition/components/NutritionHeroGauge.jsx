import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import NutritionProteinTile from '../NutritionProteinTile.jsx'
import NutritionCreatineTile from '../NutritionCreatineTile.jsx'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'

export default function NutritionHeroGauge({ targetProtein, targetCreatine, dayLog }) {
  const isFa = baseLang(getLang()) === 'fa'
  const protein = Math.round((dayLog.protein || 0) * 10) / 10
  const creatine = Math.round((dayLog.creatine || 0) * 10) / 10
  const progress = (value, target) => target > 0 ? Math.round(value / target * 100) : 0

  return (
    <section className="card blue mb-4 rounded-2xl p-4" data-tone="blue">
      <CardHeader
        title={isFa ? 'پیشرفت روزانه' : 'Daily progress'}
        icon="chart"
        tone="blue"
        showOpen={false}
      />
      <div className="grid grid-cols-2 gap-2">
        <NutritionProteinTile isFa={isFa} tone="blue" showRemaining proteinConsumed={protein} targetProtein={targetProtein} proteinPct={progress(protein, targetProtein)} />
        <NutritionCreatineTile isFa={isFa} tone="blue" showRemaining creatineConsumed={creatine} targetCreatine={targetCreatine} creatinePct={progress(creatine, targetCreatine)} />
      </div>
    </section>
  )
}

export function NutritionVitaminChecklist({ onAddSupplement, children }) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <section className="card blue mb-4 rounded-2xl p-4" data-tone="blue">
      <CardHeader
        title={isFa ? 'ویتامین‌ها و مکمل‌ها' : 'Vitamins & supplements'}
        icon="pill"
        tone="blue"
        showOpen={false}
        actions={
          <button type="button" onClick={onAddSupplement} aria-label={isFa ? 'افزودن مکمل' : 'Add supplement'}
            title={isFa ? 'افزودن مکمل' : 'Add supplement'}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-700 transition-colors hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300">
            <Icon name="plus" size={17} />
          </button>
        }
      />
      {children || (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl bg-[var(--surface-2)] px-3 py-2.5">
          <p className="m-0 text-xs leading-relaxed text-[var(--label-2)]">
            {isFa ? 'هنوز ویتامین یا مکملی در روتین ثبت نشده است.' : 'No vitamins or supplements in your routine yet.'}
          </p>
          <button type="button" onClick={onAddSupplement}
            className="min-h-10 rounded-lg px-2 text-xs font-bold text-blue-700 hover:bg-blue-500/10 dark:text-blue-300">
            {isFa ? 'افزودن مکمل' : 'Add supplement'}
          </button>
        </div>
      )}
    </section>
  )
}
