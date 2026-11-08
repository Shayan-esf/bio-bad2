import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function CoachDietBankPickerModal({
  isOpen,
  onClose,
  records = [],
  currentPlanTitle = '',
  onApplyRecord,
  onSaveCurrentPlan,
}) {
  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
      dir="rtl"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep)] text-[var(--label)] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-[scaleUp_0.15s_ease-out]"
      >
        {/* Modal Header */}
        <div className="p-4 border-b border-[var(--sep)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Icon name="apple" size={17} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                بانک رژیم‌های آمادهٔ مربی
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                بارگذاری الگوی ذخیره‌شده روی رژیم جاری شاگرد
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center border-0 cursor-pointer"
          >
            <Icon name="xmark" size={13} />
          </button>
        </div>

        {/* Body Content List */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5 flex-1 overscroll-contain">
          {records.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--label-3)]">
              هنوز رژیمی در بانک خودتان ذخیره نکرده‌اید. با دکمهٔ پایین، رژیم جاری را ذخیره کنید.
            </div>
          ) : (
            records.map(record => {
              const payload = record.payload || {}
              const sampleDay = payload.weeklyDays?.[0]
              const mealCount = sampleDay
                ? Object.values(sampleDay.meals || {}).reduce((sum, items) => sum + (items?.length || 0), 0)
                : 0
              return (
                <div
                  key={record.id}
                  onClick={() => {
                    onApplyRecord?.(record)
                    onClose()
                  }}
                  className="p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] hover:border-emerald-500/50 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black text-[var(--label)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {record.title}
                      </span>
                      {payload.targetCalories ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold border border-amber-500/20">
                          {toPersianDigits(payload.targetCalories)} کیلوکالری
                        </span>
                      ) : null}
                      {payload.proteinGrams ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-extrabold border border-emerald-500/20">
                          {toPersianDigits(payload.proteinGrams)}g پروتئین
                        </span>
                      ) : null}
                    </div>
                    {record.subtitle ? (
                      <p className="text-[11px] text-[var(--label-3)] m-0 leading-relaxed">
                        {record.subtitle}
                      </p>
                    ) : null}
                    <div className="text-[10px] text-[var(--label-2)] pt-1 flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[9.5px]">
                        روز نمونه با {toPersianDigits(mealCount)} قلم غذا
                      </span>
                      {payload.carbsGrams ? (
                        <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[9.5px]">
                          کربوهیدرات {toPersianDigits(payload.carbsGrams)}g
                        </span>
                      ) : null}
                      {payload.fatsGrams ? (
                        <span className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[9.5px]">
                          چربی {toPersianDigits(payload.fatsGrams)}g
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    <span>بارگذاری</span>
                    <Icon name="chevronLeft" size={14} />
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-[var(--sep)] bg-[var(--surface-2)]/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
          >
            بستن
          </button>
          <button
            type="button"
            onClick={onSaveCurrentPlan}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer transition-all shadow-xs active:scale-95"
          >
            <Icon name="bookmark" size={13} />
            <span>
              ذخیرهٔ رژیم جاری در بانک{currentPlanTitle ? ` «${currentPlanTitle}»` : ''}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
