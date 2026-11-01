import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function WorkoutRoutinesTab({
  allWorkoutSplits,
  handleDeleteCustomRoutine,
  handleOpenAssignModal,
  setPreviewDetailItem,
}) {
  return (
<div className="space-y-4">
  <div className="flex items-center justify-between">
    <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
      <Icon name="dumbbell" size={16} className="text-amber-500" />
      <span>بانک برنامه‌ها و اسپلیت‌های تمرینی مربی</span>
    </h3>
    <span className="text-xs text-[var(--label-3)]">
      {toPersianDigits(allWorkoutSplits.length)} برنامه موجود
    </span>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
    {allWorkoutSplits.map((item, idx) => {
      const daysCount = item.days?.length || 0
      return (
        <div
          key={item.id || idx}
          className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                  <Icon name="dumbbell" size={16} />
                </div>
                <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                  {item.title}
                </h4>
              </div>
              {item.isCustom ? (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                  اختصاصی مربی
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)]">
                  {toPersianDigits(daysCount)} روز
                </span>
              )}
            </div>

            <p className="text-xs text-[var(--label-2)] m-0 line-clamp-2">
              {item.desc || 'الگوی تمرینی مهندسی‌شده با حرکات کاتالوگ بیوپاد'}
            </p>

            {/* Days tags */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {(item.days || []).slice(0, 4).map((d, dIdx) => (
                <span
                  key={dIdx}
                  className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)] truncate max-w-[120px]"
                >
                  {d.title || `جلسه ${toPersianDigits(dIdx + 1)}`}
                </span>
              ))}
              {daysCount > 4 && (
                <span className="text-[10px] text-[var(--label-3)]">
                  +{toPersianDigits(daysCount - 4)} روز دیگر
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDetailItem({ type: 'workout', item })}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer"
              >
                حرکات
              </button>
              {item.isCustom && (
                <button
                  type="button"
                  onClick={() => handleDeleteCustomRoutine(item.id)}
                  className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  title="حذف از بانک"
                >
                  <Icon name="trash" size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleOpenAssignModal('workout', item.title, item)}
              className="px-3 py-1.5 rounded-xl text-xs font-black text-white bg-amber-600 hover:bg-amber-500 shadow-xs cursor-pointer transition-all flex items-center gap-1"
            >
              <Icon name="check" size={12} />
              <span>اعمال به شاگرد</span>
            </button>
          </div>
        </div>
      )
    })}
  </div>
</div>
  )
}
