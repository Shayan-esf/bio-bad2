import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { GLP1_DRUGS, INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import Glp1WeightCard from './Glp1WeightCard.jsx'
import Glp1Trends from './Glp1Trends.jsx'
import {
  Glp1DrugLevelChart,
  Glp1SiteRotationCard,
  Glp1DoctorReportCard,
} from './Glp1TrendsInsights.jsx'

const PANEL = 'card flex flex-col gap-3 p-4 sm:p-5'
const SECONDARY = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-(--surface-2) px-3 py-2 text-xs font-bold text-(--label) transition-colors hover:bg-(--surface-3) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'

const formatDate = value => {
  const date = new Date(value?.length === 10 ? `${value}T12:00:00` : value)
  return value && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
}

export default function Glp1TrendsTab({
  overview,
  injections,
  symptoms,
  weights,
  unit,
  date,
  onAddShot,
  onEditShot,
  onCopyToast,
}) {
  return (
    <div className="flex flex-col gap-4">
      <Glp1WeightCard
        injections={overview.activeInjections}
        weights={weights}
        unit={unit}
        date={date}
      />

      <Glp1DrugLevelChart
        injections={overview.activeInjections}
        date={date}
      />

      <Glp1Trends
        injections={injections}
        symptoms={symptoms}
        weights={weights}
        unit={unit}
        date={date}
      />

      <Glp1SiteRotationCard
        injections={injections}
        suggestedNextSite={overview.suggestedNextSite}
      />

      <Glp1DoctorReportCard
        overview={overview}
        injections={injections}
        symptoms={symptoms}
        weights={weights}
        unit={unit}
        onCopyToast={onCopyToast}
      />

      {/* Injection History Card with Title + Subtitle */}
      <section className={PANEL} aria-label="تاریخچه تزریق‌ها">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="cross" tone="blue" size="sm" />
            <div className="min-w-0">
              <h2 className="m-0 text-sm font-black text-(--label)">تاریخچه تزریق‌ها</h2>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                {injections.length > 0
                  ? `${fa(injections.length)} نوبت تزریق ثبت‌شده در پرونده دوره`
                  : 'فهرست کامل تزریق‌ها، دوزها و محل تزریق'}
              </p>
            </div>
          </div>
          <button type="button" className={SECONDARY} onClick={onAddShot}>
            <Icon name="plus" size={14} /> ثبت تزریق
          </button>
        </header>

        {injections.length === 0 ? (
          <p className="m-0 rounded-xl bg-blue-500/[0.06] p-3 text-xs leading-relaxed text-(--label-2)">
            برای دیدن تاریخچه و برآورد فاصله نوبت‌ها، اولین تزریق انجام‌شده را ثبت کنید.
          </p>
        ) : (
          <ul className="m-0 list-none divide-y divide-(--sep) p-0">
            {[...injections].sort((a, b) => new Date(b.date) - new Date(a.date)).map(shot => (
              <li key={shot.id} className="py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="text-sm font-bold">
                    {GLP1_DRUGS[shot.drugId]?.brandFa.split(' / ')[0] || 'تزریق ثبت‌شده'} · {fa(shot.doseMg)} میلی‌گرم
                  </span>
                  <time dateTime={shot.date} className="text-xs text-(--label-2)">{formatDate(shot.date)}</time>
                </div>
                <p className="mb-0 mt-1 text-xs text-(--label-2)">
                  {INJECTION_SITES.find(site => site.id === shot.site)?.labelFa || shot.site}
                </p>
                {shot.note && <p className="mb-0 mt-1 wrap-anywhere text-xs leading-relaxed text-(--label-2)">{shot.note}</p>}
                {shot.id && (
                  <button type="button" className={SECONDARY + ' mt-2'} onClick={() => onEditShot(shot)}>
                    ویرایش تزریق
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
