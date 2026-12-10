import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { CardHeader } from '@shared/ui'

export default function WeightCardHeader({ isFa, isLoggedToday, latest, unit }) {
  const title = isFa ? 'وزن بدن' : t('Body weight')
  const status = latest
    ? (isLoggedToday
        ? (isFa ? 'امروز ثبت شد' : t('Logged today'))
        : (isFa ? 'امروز ثبت نشده' : t('Not logged today')))
    : (isFa ? 'وزنی ثبت نشده' : 'No weight yet')

  return (
    <CardHeader
      title={title}
      subtitle={status}
      icon="scale"
      tone="peach"
      showOpen={false}
      className="!mb-0"
      actions={latest && (
        <span className="shrink-0 text-2xl font-black leading-none tabular-nums text-[var(--label)] sm:text-3xl">
          {isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}{' '}
          <span className="text-xs font-semibold text-[var(--label-2)]">{unit}</span>
        </span>
      )}
    />
  )
}
