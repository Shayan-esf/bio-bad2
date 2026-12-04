import { fmtNum, fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { bwSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { WeightReminder } from './WeightTrackingExtras.jsx'
import WeightScale3dSvg from '../../components/WeightScale3dSvg.jsx'

export default function WeightHeroCard({ latest, prev, displayUnit, isFa, isLoggedToday, reminder, update }) {
  const num = value => isFa ? toPersianDigits(fmtNum(value)) : fmtNum(value)
  const delta = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null

  return (
    <section className="card card-energy weight-detail-hero" aria-label={isFa ? 'آخرین وزن' : 'Latest weight'}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="weight-detail-heading">
            <CardIcon name="scale" tone="peach" size="md" />
            <div className="min-w-0">
              <h2>{isFa ? 'آخرین وزن' : 'Latest weight'}</h2>
              <p>{latest
                ? (isLoggedToday ? (isFa ? 'ثبت امروز' : 'Logged today') : fmtDate(latest.d))
                : (isFa ? 'برای شروع، وزن خود را ثبت کنید.' : 'Log your first weigh-in to get started.')}</p>
            </div>
          </div>
          {latest && (
            <>
              <div className="my-1 flex flex-wrap items-baseline gap-x-2">
                <strong className="text-4xl font-black tabular-nums">{num(latest.w)}</strong>
                <span className="text-sm text-[var(--label-2)]">{displayUnit}</span>
              </div>
              {delta != null && (
                <p className="mt-2 mb-0 text-xs text-[var(--label-2)]">
                  <bdi>{delta > 0 ? '+' : ''}{num(delta)}</bdi> {displayUnit}{' '}
                  {isFa ? 'نسبت به ثبت قبلی' : 'since the previous entry'}
                </p>
              )}
            </>
          )}
        </div>
        <div className="w-24 shrink-0 sm:w-32" aria-hidden="true">
          <WeightScale3dSvg size={88} weight={latest ? num(latest.w) : '—'} unit={displayUnit} isLoggedToday={isLoggedToday} />
        </div>
      </div>
      <button type="button" className="weight-detail-action" onClick={() => bwSheet(isLoggedToday ? { entryDate: todayISO() } : { allowPastDate: true })}>
        <Icon name={isLoggedToday ? 'pencil' : 'plus'} size={16} />
        {isLoggedToday ? (isFa ? 'ویرایش وزن امروز' : 'Edit today’s weight') : (isFa ? 'ثبت وزن امروز' : 'Log today’s weight')}
      </button>
      <WeightReminder reminder={reminder} update={update} isFa={isFa} />
    </section>
  )
}
