import { Link } from 'react-router-dom'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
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
    <div className="relative z-10 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 min-w-0 text-sm font-extrabold leading-tight text-[var(--label)]">
          <span className="flex items-center gap-2">{titleContent}</span>
        </h3>
        <Link
          to="/weight-trend"
          aria-label={isFa ? 'دیدن گزارش وزن' : 'View weight report'}
          title={isFa ? 'دیدن گزارش' : 'View report'}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
        >
          <Icon name="chartLine" style={{ fontSize: 17 }} />
        </Link>
      </div>

      {latest && (
        <div>
          <span className="text-2xl font-black leading-none tabular-nums text-[var(--label)] sm:text-3xl">
            {isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}{' '}
            <span className="text-xs font-semibold text-[var(--label-2)]">{unit}</span>
          </span>
        </div>
      )}
    </div>
  )
}
