import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import WaterGlass3dSvg from '@domains/today/features/water-tracker/WaterGlass3dSvg.jsx'
import { formatWaterVolume } from '@domains/nutrition/lib/hydration/hydration-model.js'

const PACING_META = {
  completed: {
    fa: 'هدف روزانه تکمیل شد',
    en: 'Daily goal met',
    badgeCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    bannerCls: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
  },
  ahead: {
    fa: 'پیشرو از برنامه',
    en: 'Ahead of pace',
    badgeCls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    bannerCls: 'bg-sky-500/[0.08] text-sky-800 dark:text-sky-200',
  },
  on_track: {
    fa: 'روی ریتم استاندارد',
    en: 'On track',
    badgeCls: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
    bannerCls: 'bg-sky-500/[0.07] text-(--label-2)',
  },
  behind: {
    fa: 'عقب از ریتم امروز',
    en: 'Behind pace',
    badgeCls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    bannerCls: 'bg-amber-500/10 text-amber-800 dark:text-amber-200',
  },
}

export function HydrationHeroCard({
  hyd,
  intraTotal,
  pacing,
  selectedIso,
  today,
  isFa,
  compact = false,
  onOpenSettings,
}) {
  const isToday = selectedIso === today
  const statusKey = isToday
    ? (pacing?.status || (hyd.isMet ? 'completed' : hyd.isDeficit ? 'behind' : 'on_track'))
    : (hyd.isMet ? 'completed' : hyd.isDeficit ? 'behind' : 'on_track')
  const meta = PACING_META[statusKey] || PACING_META.on_track

  if (compact) {
    return (
      <section className="card blue mb-4 p-4" data-tone="blue">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="drop" tone="blue" size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="m-0 truncate text-base font-black text-(--label) tabular-nums">
                  {toPersianDigits(hyd.total)} / {toPersianDigits(hyd.target)} ml
                </h2>
                <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${meta.badgeCls}`}>
                  {isFa ? meta.fa : meta.en}
                </span>
              </div>
              <p className="m-0 mt-1 truncate text-[11px] text-(--label-2)">
                {hyd.isMet
                  ? (isFa ? 'هیدراتاسیون کامل ثبت شده است' : 'Daily hydration complete')
                  : (isFa
                      ? `${toPersianDigits(hyd.deficitMl)} میلی‌لیتر مانده تا هدف روزانه`
                      : `${hyd.deficitMl} ml remaining to goal`)}
              </p>
            </div>
          </div>

          <span className="shrink-0 text-sm font-black tabular-nums text-sky-700 dark:text-sky-300">
            {toPersianDigits(hyd.pct)}٪
          </span>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              hyd.isMet
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                : 'bg-gradient-to-r from-sky-600 to-sky-400'
            }`}
            style={{ width: `${Math.min(100, hyd.pct)}%` }}
          />
        </div>
      </section>
    )
  }

  return (
    <section className="card blue relative mb-4 overflow-hidden p-4" data-tone="blue">
      {/* Top Row: Volume & 3D Glass */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-(--label-2)">
              {isToday
                ? (isFa ? 'مصرف آب امروز' : 'Today Water Intake')
                : (isFa ? 'مصرف آب این روز' : 'Day Water Intake')}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${meta.badgeCls}`}>
              {isFa ? meta.fa : meta.en}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-[36px] font-black leading-none tracking-tight tabular-nums text-sky-600 dark:text-sky-400">
              {toPersianDigits(hyd.total)}
            </span>
            <span className="text-sm font-bold text-sky-600/80 dark:text-sky-400/80">ml</span>
            <span className="ms-1 text-xs font-bold text-(--label-2) tabular-nums">
              ({toPersianDigits(hyd.pct)}٪)
            </span>
          </div>

          <div className="mt-1.5 text-[11px] font-semibold text-(--label-2)">
            {hyd.isMet
              ? (isFa ? 'هدف روزانه به‌طور کامل تکمیل شد ✦' : 'Daily goal completed ✦')
              : (isFa
                  ? `${toPersianDigits(hyd.deficitMl)} ml (${toPersianDigits(pacing?.glassesLeft || Math.ceil(hyd.deficitMl / 250))} لیوان) تا هدف`
                  : `${hyd.deficitMl} ml (${pacing?.glassesLeft || Math.ceil(hyd.deficitMl / 250)} glasses) left`)}
          </div>
        </div>

        <WaterGlass3dSvg size={98} fillPct={hyd.pct} />
      </div>

      {/* Progress Bar */}
      <div className="mt-3">
        <div className="h-2 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              hyd.isMet
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                : 'bg-gradient-to-r from-sky-600 to-sky-400'
            }`}
            style={{ width: `${Math.min(100, hyd.pct)}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px]">
          <span className="text-(--label-2)">
            {isFa ? `حجم کل: ${formatWaterVolume(hyd.total, true)}` : `Total: ${formatWaterVolume(hyd.total, false)}`}
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold text-sky-700 hover:underline dark:text-sky-300"
          >
            {isFa ? `هدف: ${toPersianDigits(hyd.target)} ml` : `Goal: ${hyd.target} ml`}
          </button>
        </div>
      </div>

      {/* Smart METs Workout Hydration Adjustment Banner */}
      {hyd.workoutBonus?.bonusMl > 0 && (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-orange-500/20 bg-gradient-to-l from-orange-500/[0.08] via-sky-500/[0.05] to-transparent px-3 py-2 text-[11px]">
          <span className="flex items-center gap-1.5 font-bold text-(--label) min-w-0 truncate">
            <Icon name="flame" size={13} className="shrink-0 text-orange-500" />
            <span className="truncate">
              {isFa
                ? `آب جبرانی تمرین امروز (+${toPersianDigits(hyd.workoutBonus.bonusMl)} ml)`
                : `Workout sweat bonus (+${hyd.workoutBonus.bonusMl} ml)`}
            </span>
          </span>
          {hyd.workoutBonus.hasDetailedWorkout && hyd.workoutBonus.netActiveKcal > 0 && (
            <span className="shrink-0 font-mono text-[10.5px] font-extrabold text-orange-700 dark:text-orange-300 tabular-nums" dir="ltr">
              {isFa
                ? `${toPersianDigits(hyd.workoutBonus.netActiveKcal)} kcal · ${toPersianDigits(hyd.workoutBonus.effectiveAvgMet)} MET`
                : `${hyd.workoutBonus.netActiveKcal} kcal · ${hyd.workoutBonus.effectiveAvgMet} MET`}
            </span>
          )}
        </div>
      )}

      {/* Pacing & Context Strip */}
      {isToday && pacing && !hyd.isMet && pacing.expectedMl > 0 && (
        <div className={`mt-3 flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[11px] font-bold ${meta.bannerCls}`}>
          <span className="flex items-center gap-1.5">
            <Icon name={pacing.status === 'behind' ? 'clock' : 'sparkles'} size={13} />
            {pacing.status === 'behind'
              ? (isFa
                  ? `تا این ساعت حدود ${toPersianDigits(pacing.expectedMl)} ml انتظار می‌رفت — یک لیوان آب بنوش.`
                  : `Expected ~${pacing.expectedMl} ml by now — grab a glass.`)
              : (isFa
                  ? `ریتم آبرسانی عالی است (انتظار تا الان: ${toPersianDigits(pacing.expectedMl)} ml)`
                  : `Great pace (expected ~${pacing.expectedMl} ml by now)`)}
          </span>
        </div>
      )}

      {/* Badges Row */}
      {(intraTotal > 0 || hyd.hasWorkout || (hyd.electrolytes?.length || 0) > 0) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {intraTotal > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-teal-500/20 bg-teal-500/10 px-2.5 py-1 text-[11px] font-bold text-teal-700 dark:text-teal-300">
              <Icon name="dumbbell" size={12} />
              {isFa ? `حین تمرین: ${toPersianDigits(intraTotal)} ml` : `Intra-workout: ${intraTotal}ml`}
            </span>
          )}
          {hyd.hasWorkout && intraTotal === 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-[11px] font-bold text-sky-700 dark:text-sky-300">
              <Icon name="sparkles" size={12} />
              {isFa ? 'شامل +۵۰۰ml بانس تمرین' : 'Includes +500ml workout bonus'}
            </span>
          )}
          {(hyd.electrolytes?.length || 0) > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-[11px] font-bold text-purple-700 dark:text-purple-300">
              <Icon name="bolt" size={12} />
              {isFa
                ? `${toPersianDigits(hyd.electrolytes.length)} الکترولیت ثبت‌شده`
                : `${hyd.electrolytes.length} electrolytes logged`}
            </span>
          )}
        </div>
      )}
    </section>
  )
}
