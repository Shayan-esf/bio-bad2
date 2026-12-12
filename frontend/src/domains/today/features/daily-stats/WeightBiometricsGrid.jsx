import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

export default function WeightBiometricsGrid({ isFa, unit, latestWeekAvg, targetW, goalDelta, totalDelta }) {
  const distance = targetW ? goalDelta : totalDelta
  const metrics = [
    { label: isFa ? 'میانگین هفتهٔ آخر' : 'Last logged week avg.', value: latestWeekAvg },
    {
      label: targetW ? (isFa ? 'فاصله تا هدف' : t('To goal')) : (isFa ? 'تغییر کل' : t('Total change')),
      value: targetW && distance != null ? Math.abs(distance) : distance,
      signed: !targetW,
    },
  ].filter(({ value }) => value != null)

  if (!metrics.length) return null

  return (
    <dl className="m-0 flex rounded-2xl bg-[var(--surface-2)] py-2.5 text-center text-xs">
      {metrics.map(({ label, value, signed }) => {
        const number = fmtNum(value)
        return (
          <div key={label} className="flex flex-1 flex-col justify-between gap-1 px-1 last:border-s last:border-[var(--sep)] only:border-0">
            <dt className="text-[var(--label-2)]">{label}</dt>
            <dd className="m-0 text-sm font-bold tabular-nums text-[var(--label)]">
              <bdi dir="ltr">{signed && value > 0 ? '+' : ''}{isFa ? toPersianDigits(number) : number} <span className="text-xs font-normal">{unit}</span></bdi>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
