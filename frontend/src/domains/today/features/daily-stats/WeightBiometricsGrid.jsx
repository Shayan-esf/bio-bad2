import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

export default function WeightBiometricsGrid({ isFa, unit, latestWeekAvg, targetW, goalDelta, totalDelta }) {
  const distance = targetW ? goalDelta : totalDelta
  const metrics = [
    { label: isFa ? 'میانگین هفته' : 'Weekly average', value: latestWeekAvg },
    {
      label: targetW ? (isFa ? 'فاصله تا هدف' : t('To goal')) : (isFa ? 'تغییر کل' : t('Total change')),
      value: targetW && distance != null ? Math.abs(distance) : distance,
      signed: !targetW,
    },
  ].filter(({ value }) => value != null)

  if (!metrics.length) return null

  return (
    <dl className="m-0 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--sep)] pt-2 text-xs">
      {metrics.map(({ label, value, signed }) => {
        const number = fmtNum(value)
        return (
          <div key={label} className="flex items-baseline gap-1.5">
            <dt className="text-[var(--label-2)]">{label}</dt>
            <dd className="m-0 font-semibold tabular-nums text-[var(--label)]">
              <bdi>{signed && value > 0 ? '+' : ''}{isFa ? toPersianDigits(number) : number} {unit}</bdi>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
