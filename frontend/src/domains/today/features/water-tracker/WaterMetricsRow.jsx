import CareFacts from '../CareFacts.jsx'
import CareReading, { CareSymbol } from '../CareReading.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import WaterGlass3dSvg from './WaterGlass3dSvg.jsx'

const PACING_TILE = {
  completed: { fa: 'تکمیل شد', en: 'Met', cls: 'text-emerald-600 dark:text-emerald-400' },
  ahead: { fa: 'پیشرو', en: 'Ahead', cls: 'text-sky-700 dark:text-sky-300' },
  on_track: { fa: 'روی ریتم', en: 'On track', cls: 'text-sky-700 dark:text-sky-300' },
  behind: { fa: 'عقب از ریتم', en: 'Behind', cls: 'text-amber-600 dark:text-amber-400' },
}

export default function WaterMetricsRow({
  care,
  isFa,
  hyd,
  intraTotal,
  pacing,
  avgLiters,
  timeframeLabel,
}) {
  const pct = Math.min(100, hyd.pct || 0)
  const glassesLeft = pacing?.glassesLeft ?? Math.ceil(hyd.deficitMl / 250)
  const electrolytesCount = hyd.electrolytes?.length || 0
  const paceMeta = PACING_TILE[pacing?.status || 'on_track']

  const statusText = hyd.total === 0
    ? (isFa
        ? `هدف امروز: ${toPersianDigits(hyd.target)} میلی‌لیتر`
        : `Today's target: ${hyd.target} ml`)
    : hyd.isMet
      ? (isFa ? 'به هدف آب روزانه رسیدی' : 'Daily hydration goal reached')
      : (isFa
          ? `${toPersianDigits(hyd.deficitMl)} میلی‌لیتر تا تکمیل هدف`
          : `${hyd.deficitMl} ml remaining to goal`)

  // Third contextual tile adapts to the most relevant signal
  const thirdTile = intraTotal > 0
    ? {
        label: isFa ? 'حین تمرین' : 'Intra',
        value: isFa ? `${toPersianDigits(intraTotal)} ml` : `${intraTotal} ml`,
        cls: 'text-teal-700 dark:text-teal-300',
      }
    : electrolytesCount > 0
      ? {
          label: isFa ? 'الکترولیت' : 'Electrolytes',
          value: isFa ? `${toPersianDigits(electrolytesCount)} مورد` : `${electrolytesCount} logged`,
          cls: 'text-purple-700 dark:text-purple-300',
        }
      : hyd.hasWorkout
        ? {
            label: isFa ? 'بانس تمرین' : 'Workout',
            value: isFa ? '+۵۰۰ ml' : '+500 ml',
            cls: 'text-sky-700 dark:text-sky-300',
          }
        : avgLiters != null
          ? {
              label: isFa ? `میانگین ${timeframeLabel || 'دوره'}` : `${timeframeLabel || 'Range'} avg`,
              value: isFa ? `${toPersianDigits(avgLiters)} لیتر` : `${avgLiters} L`,
              cls: 'text-sky-700 dark:text-sky-300',
            }
          : {
              label: isFa ? 'نوبت ثبت‌شده' : 'Logs',
              value: isFa ? `${toPersianDigits(hyd.logs.length)} نوبت` : `${hyd.logs.length}`,
              cls: 'text-[var(--label)]',
            }

  return (
    <>
      {care ? (
        <CareReading kind="water" isFa={isFa} progress={pct}
          value={new Intl.NumberFormat(isFa ? 'fa-IR' : 'en').format(hyd.total)}
          unit={isFa ? 'میلی‌لیتر' : 'ml'}
          caption={hyd.isMet ? statusText : (isFa ? `هدف امروز ${toPersianDigits(hyd.target)} میلی‌لیتر` : `Goal: ${hyd.target} ml`)}>
          <WaterGlass3dSvg size={78} fillPct={hyd.pct} />
        </CareReading>
      ) : (
        <div className="my-3 rounded-2xl bg-sky-500/[0.08] p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
                {isFa ? 'آب ثبت‌شده امروز' : 'Water logged today'}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
                <strong className="text-2xl leading-none font-black text-[var(--label)]">
                  {toPersianDigits(hyd.total)}
                </strong>
                <span className="text-xs text-[var(--label-2)]">
                  {isFa ? `از ${toPersianDigits(hyd.target)} میلی‌لیتر` : `of ${hyd.target} ml`}
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <WaterGlass3dSvg size={62} fillPct={hyd.pct} />
            </div>
          </div>

          <div
            role="progressbar"
            aria-label={isFa ? 'پیشرفت هدف آب روزانه' : 'Daily water goal progress'}
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="my-2.5 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
          >
            <div
              className={`h-full rounded-full motion-safe:transition-[width] ${
                hyd.isMet ? 'bg-emerald-500' : 'bg-sky-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-semibold text-[var(--label-2)]">
            <p className="m-0">{statusText}</p>
            <span className="tabular-nums text-sky-700 dark:text-sky-300">
              {isFa ? `${toPersianDigits(hyd.pct)}٪ هدف` : `${hyd.pct}% of goal`}
            </span>
          </div>
        </div>
      )}

      {/* 3 Glanceable Info Tiles */}
      {care ? (
        <CareFacts items={[
          { id: 'left', label: isFa ? 'لیوان باقی‌مانده' : 'Glasses left', icon: <CareSymbol name="glass" />,
            value: isFa ? toPersianDigits(glassesLeft) : glassesLeft },
          { id: 'pace', label: isFa ? 'ریتم الان' : 'Pace', icon: <CareSymbol name="pace" />,
            value: isFa ? paceMeta.fa : paceMeta.en, compact: true },
          { id: 'logs', label: thirdTile.label, icon: <CareSymbol name="log" />,
            value: thirdTile.value, compact: true },
        ]} />
      ) : (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'باقیمانده' : 'Remaining'}
            </p>
            <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
              {hyd.isMet
                ? (isFa ? 'تکمیل شد' : 'Complete')
                : (isFa ? `${toPersianDigits(glassesLeft)} لیوان` : `${glassesLeft} glasses`)}
            </p>
          </li>

          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'ریتم الان' : 'Pace'}
            </p>
            <p className={`m-0 mt-1 truncate text-xs font-black ${paceMeta.cls}`}>
              {isFa ? paceMeta.fa : paceMeta.en}
            </p>
          </li>

          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {thirdTile.label}
            </p>
            <p className={`m-0 mt-1 truncate text-xs font-black tabular-nums ${thirdTile.cls}`}>
              {thirdTile.value}
            </p>
          </li>
        </ul>
      )}
    </>
  )
}
