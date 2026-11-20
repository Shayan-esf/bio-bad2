import Icon from '@shared/ui/Icon.jsx'

export default function CalorieCoachRegimenBadge({ todayRegimenData, S, goals, nav }) {
  const isPrescribed = Boolean(
    todayRegimenData?.isCoachPrescribed ||
    S?.dietPlan?.isCoachPrescribed ||
    goals?.isCoachLocked
  )

  if (!isPrescribed) return null

  const rawCoach = (todayRegimenData?.coachName || S?.dietPlan?.coachName || goals?.coachName || '').trim()
  const coachLabel = !rawCoach
    ? 'رژیم اختصاصی مربی رسمی'
    : rawCoach.startsWith('مربی')
      ? `رژیم اختصاصی ${rawCoach}`
      : `رژیم اختصاصی مربی (${rawCoach})`

  return (
    <div
      className="card emerald select-none border border-emerald-500/25 bg-gradient-to-br from-emerald-500/12 via-[var(--surface)] to-emerald-500/5 shadow-2xs"
      data-tone="emerald"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Icon name="award" size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-[13.5px] font-black text-emerald-900 dark:text-emerald-200 leading-snug">
                {coachLabel}
              </h4>
              <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                اهداف تجویزی
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] mt-1 font-medium leading-relaxed">
              اهداف کالری و ماکروها مستقیماً توسط مربی تعیین شده و در کالری‌شمار اعمال شده است.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 pt-3.5 border-t border-emerald-500/20 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300 font-bold">
          <Icon name="checkCircle" size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>برنامه تجویزی فعال در کالری‌شمار</span>
        </div>

        <button
          type="button"
          onClick={() => nav('/diet-plan')}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-[11px] shadow-xs cursor-pointer inline-flex items-center gap-1 transition-all shrink-0"
        >
          <span>مشاهده دستور مربی</span>
          <Icon name="chevronLeft" size={12} />
        </button>
      </div>
    </div>
  )
}