import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function CalorieCoachRegimenBadge({ todayRegimenData, S, goals, nav }) {
  const isPrescribed = Boolean(
    todayRegimenData?.isCoachPrescribed ||
    S?.dietPlan?.isCoachPrescribed ||
    goals?.isCoachLocked
  )

  if (!isPrescribed) return null

  const rawCoach = (
    todayRegimenData?.coachName ||
    S?.dietPlan?.coachName ||
    goals?.coachName ||
    ''
  ).trim()

  const coachSubtitle = !rawCoach
    ? 'تجویز مربی رسمی'
    : rawCoach.startsWith('مربی') || rawCoach.startsWith('استاد')
      ? `تجویز ${rawCoach}`
      : `تجویز مربی ${rawCoach}`

  const regimen = todayRegimenData?.regimen
  const targetKcal = Math.round(regimen?.targetKcal || goals?.targetKcal || 0)
  const proteinGrams = Math.round(regimen?.proteinGrams || goals?.proteinGrams || 0)
  const carbsGrams = Math.round(regimen?.carbsGrams || goals?.carbsGrams || 0)
  const fatGrams = Math.round(regimen?.fatGrams || goals?.fatGrams || 0)
  const hasTargets = targetKcal > 0

  const macroChips = [
    {
      key: 'kcal',
      label: 'کالری',
      value: toFaNum(targetKcal),
      unit: 'kcal',
      valueClass: 'text-emerald-700 dark:text-emerald-300',
      dotClass: 'bg-emerald-500',
    },
    {
      key: 'protein',
      label: 'پروتئین',
      value: toFaNum(proteinGrams),
      unit: 'گرم',
      valueClass: 'text-sky-600 dark:text-sky-400',
      dotClass: 'bg-sky-500',
    },
    {
      key: 'carbs',
      label: 'کربوهیدرات',
      value: toFaNum(carbsGrams),
      unit: 'گرم',
      valueClass: 'text-amber-600 dark:text-amber-400',
      dotClass: 'bg-amber-500',
    },
    {
      key: 'fat',
      label: 'چربی',
      value: toFaNum(fatGrams),
      unit: 'گرم',
      valueClass: 'text-rose-600 dark:text-rose-400',
      dotClass: 'bg-rose-500',
    },
  ]

  return (
    <div
      className="card emerald select-none border border-emerald-500/25"
      data-tone="emerald"
    >
      {/* Top Header Row — Icon + Compact Title Stack + Live Pill */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <CardIcon name="trophy" tone="emerald" size="md" />
          <div className="min-w-0 flex-1">
            <h4 className="text-[14px] font-black text-[var(--label)] leading-tight truncate">
              رژیم اختصاصی مربی
            </h4>
            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 truncate">
              <Icon name="checkCircle" size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{coachSubtitle}</span>
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          اهداف تجویزی
        </span>
      </div>

      {/* Full-Width Prescribed Targets Grid (zero empty space under icon) */}
      {hasTargets ? (
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {macroChips.map((item) => (
            <div
              key={item.key}
              className="rounded-xl bg-[var(--surface-2)]/85 border border-black/[0.04] dark:border-white/[0.06] px-2 py-2 text-center flex flex-col items-center justify-center"
            >
              <div className="flex items-center gap-1 text-[9.5px] font-bold text-[var(--label-2)] leading-none">
                <span className={`w-1.5 h-1.5 rounded-full ${item.dotClass} shrink-0`} />
                <span className="truncate">{item.label}</span>
              </div>
              <div className={`mt-1.5 text-[13px] font-black tabular-nums leading-none ${item.valueClass}`}>
                {item.value}
              </div>
              <div className="mt-0.5 text-[9px] font-semibold text-[var(--label-3)] leading-none">
                {item.unit}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[11.5px] text-[var(--label-2)] font-medium leading-relaxed rounded-xl bg-[var(--surface-2)]/75 border border-black/[0.04] dark:border-white/[0.06] px-3 py-2">
          اهداف کالری و ماکروها مستقیماً توسط مربی تعیین شده و در کالری‌شمار اعمال شده است.
        </p>
      )}

      {/* Full-Width Footer Bar — Balanced single row */}
      <div className="mt-3 pt-2.5 border-t border-emerald-500/15 flex items-center justify-between gap-2">
        <span className="text-[11px] text-[var(--label-2)] font-semibold truncate">
          {todayRegimenData?.dayName
            ? `برنامه فعال برای ${todayRegimenData.dayName}`
            : 'اعمال‌شده در کالری‌شمار'}
        </span>

        <button
          type="button"
          onClick={() => nav('/diet-plan')}
          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-[11px] shadow-xs shadow-emerald-600/20 cursor-pointer inline-flex items-center gap-1 transition-all shrink-0"
        >
          <span>مشاهده دستور مربی</span>
          <Icon name="chevronLeft" size={12} />
        </button>
      </div>
    </div>
  )
}