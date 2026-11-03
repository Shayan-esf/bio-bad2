import Icon from '@shared/ui/Icon.jsx'

export default function CalorieCoachRegimenBadge({ todayRegimenData, S, goals, nav }) {
  return (
    <>
        {/* Dedicated Coach Regimen Badge */}
        {(todayRegimenData?.isCoachPrescribed || S?.dietPlan?.isCoachPrescribed || goals?.isCoachLocked) && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-blue-500/10 to-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs flex-wrap gap-2 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="text-xl shrink-0">⭐</span>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-black text-emerald-800 dark:text-emerald-300">
                    رژیم اختصاصی مربی ({todayRegimenData?.coachName || S?.dietPlan?.coachName || goals?.coachName || 'مربی رسمی'})
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-600 text-white">
                    اهداف تجویزی
                  </span>
                </div>
                <span className="text-[10.5px] text-[var(--label-2)] block mt-0.5">
                  اهداف کالری و ماکروها مستقیماً توسط مربی تعیین شده و در کالری‌شمار اعمال شده است.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => nav('/diet-plan')}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shadow-xs cursor-pointer inline-flex items-center gap-1"
            >
              <span>مشاهده دستور مربی</span>
              <Icon name="chevronLeft" size={11} />
            </button>
          </div>
        )}
    </>
  )
}