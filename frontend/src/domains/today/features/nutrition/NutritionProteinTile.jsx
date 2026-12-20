import { t } from '@shared/lib/i18n/i18n.js'
import ProteinWheyShakerSvg from './components/ProteinWheyShakerSvg.jsx'
import NutritionMetricTile from './NutritionMetricTile.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function NutritionProteinTile({ isFa, proteinPct, proteinConsumed, targetProtein, tone, showRemaining = false }) {
  const format = value => isFa ? toPersianDigits(value) : String(value)
  const hasTarget = targetProtein > 0
  const label = t("Protein")
  const unit = t("g")
  const amount = format(proteinConsumed)
  const goal = format(targetProtein)
  const progress = Math.max(0, Math.min(100, proteinPct))
  const complete = hasTarget && proteinConsumed >= targetProtein
  const remaining = format(Math.max(0, Math.round((targetProtein - proteinConsumed) * 10) / 10))
  const status = showRemaining && hasTarget && !complete
    ? (isFa ? remaining + ' گرم مانده تا هدف' : remaining + ' g to goal')
    : proteinConsumed === 0
    ? (t("Nothing logged yet"))
    : complete
      ? (t("Goal reached"))
      : null

  return <NutritionMetricTile label={label}
    visual={<ProteinWheyShakerSvg size={42} tone={tone} fillPct={progress} />}
    amount={amount} unitLabel={hasTarget ? (isFa ? `از ${goal} ${unit}` : `of ${goal} ${unit}`) : unit}
    progress={hasTarget ? progress : null} fillClass={tone === 'blue' ? 'bg-blue-600 dark:bg-blue-400' : 'bg-amber-500'} status={status} />
}
