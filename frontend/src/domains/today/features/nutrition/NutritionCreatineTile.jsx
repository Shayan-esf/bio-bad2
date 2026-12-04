import NutritionMetricTile from './NutritionMetricTile.jsx'
import CreatineTubSvg from './components/CreatineTubSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function NutritionCreatineTile({ isFa, creatinePct, creatineConsumed, targetCreatine, tone, showRemaining = false }) {
  const format = value => isFa ? toPersianDigits(value) : String(value)
  const hasTarget = targetCreatine > 0
  const label = isFa ? 'کراتین' : 'Creatine'
  const unit = isFa ? 'گرم' : 'g'
  const amount = format(creatineConsumed)
  const goal = format(targetCreatine)
  const progress = Math.max(0, Math.min(100, creatinePct))
  const complete = hasTarget && creatineConsumed >= targetCreatine
  const remaining = format(Math.max(0, Math.round((targetCreatine - creatineConsumed) * 10) / 10))
  const status = showRemaining && hasTarget && !complete
    ? (isFa ? remaining + ' گرم مانده تا هدف' : remaining + ' g to goal')
    : creatineConsumed === 0
    ? (isFa ? 'هنوز ثبت نشده' : 'Nothing logged yet')
    : complete
      ? (isFa ? 'هدف تکمیل شد' : 'Goal reached')
      : null

  return (
    <NutritionMetricTile
      label={label}
      visual={<CreatineTubSvg size={42} tone={tone} isCompleted={complete} />}
      amount={amount}
      unitLabel={hasTarget ? (isFa ? 'از ' + goal + ' ' + unit : 'of ' + goal + ' ' + unit) : unit}
      progress={hasTarget ? progress : null}
      fillClass={tone === 'blue' ? 'bg-blue-600 dark:bg-blue-400' : 'bg-emerald-500'}
      status={status}
    />
  )
}
