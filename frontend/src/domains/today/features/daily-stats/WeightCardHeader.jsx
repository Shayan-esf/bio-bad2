import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function WeightCardHeader({ isFa, isLoggedToday, latest, unit }) {
  const title = isFa ? 'تغییرات وزن بدن' : t('Body weight')
  const status = latest
    ? (isLoggedToday
        ? (isFa ? 'امروز ثبت شد' : t('Logged today'))
        : (isFa ? 'امروز ثبت نشده' : t('Not logged today')))
    : (isFa ? 'هنوز وزنی ثبت نشده' : 'No weight logged yet')
  const titleContent = (
    <>
      <CardIcon name="scale" tone="peach" size="md" aria-hidden="true" className="self-stretch" />
      <span className="min-w-0">
        <span className="block text-sm font-extrabold text-[var(--label)]">{title}</span>
        <span className="mt-0.5 block text-xs font-medium text-[var(--label-2)]">{status}</span>
      </span>
    </>
  )

  return (
    <div className="relative z-10 flex items-center justify-between gap-2">
      <h3 className="m-0 min-w-0 text-sm font-extrabold leading-tight text-[var(--label)]">
        <span className="flex items-center gap-2">{titleContent}</span>
      </h3>

      {latest && (
        <span className="shrink-0 text-2xl font-black leading-none tabular-nums text-[var(--label)] sm:text-3xl">
          {isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}{' '}
          <span className="text-xs font-semibold text-[var(--label-2)]">{unit}</span>
        </span>
      )}
    </div>
  )
}
