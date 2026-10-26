import { useState } from 'react'
import Icon from '../../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'

export default function AssignToTraineeModal({
  isOpen,
  onClose,
  planItem, // { type: 'bundle' | 'workout' | 'diet' | 'supplement', title, data }
  traineesList = [],
  onConfirmAssign,
}) {
  const [selectedTraineeId, setSelectedTraineeId] = useState(traineesList[0]?.id || '')
  const [includeWorkout, setIncludeWorkout] = useState(true)
  const [includeDiet, setIncludeDiet] = useState(true)
  const [includeSupplements, setIncludeSupplements] = useState(true)

  if (!isOpen || !planItem) return null

  const isBundle = planItem.type === 'bundle'
  const isWorkout = planItem.type === 'workout'
  const isDiet = planItem.type === 'diet'
  const isSupplement = planItem.type === 'supplement'

  const handleConfirm = () => {
    if (!selectedTraineeId) return
    onConfirmAssign({
      traineeId: selectedTraineeId,
      planItem,
      options: {
        includeWorkout: isBundle ? includeWorkout : isWorkout,
        includeDiet: isBundle ? includeDiet : isDiet,
        includeSupplements: isBundle ? includeSupplements : isSupplement,
      },
    })
    onClose()
  }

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
        className="w-full max-w-lg rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep)] text-[var(--label)] shadow-2xl overflow-hidden flex flex-col animate-[scaleUp_0.15s_ease-out]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--sep)] bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
              <Icon name="bookmark" size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                اعمال برنامه بر روی پرونده شاگرد
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate max-w-xs">
                برنامه انتخابی: «{planItem.title}»
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center border-0 cursor-pointer transition-colors"
          >
            <Icon name="xmark" size={14} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* Trainee Select */}
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1.5">
              انتخاب شاگرد دریافت‌کننده:
            </label>
            <div className="relative">
              <select
                value={selectedTraineeId}
                onChange={e => setSelectedTraineeId(e.target.value)}
                className="w-full appearance-none ps-3 pe-8 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs sm:text-sm font-bold text-[var(--label)] cursor-pointer focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {traineesList.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.membershipTier === 'private' ? 'VIP خصوصی' : 'نیمه‌خصوصی'}) — {t.goal || 'هدف عمومی'}
                  </option>
                ))}
              </select>
              <Icon
                name="chevronDown"
                size={14}
                className="absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--label-3)]"
              />
            </div>
          </div>

          {/* Bundle Options */}
          {isBundle && (
            <div className="p-3.5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-2.5">
              <div className="text-xs font-black text-[var(--label)]">
                بخش‌های مورد نظر جهت درون‌ریزی در پرونده:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] cursor-pointer text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={includeWorkout}
                    onChange={e => setIncludeWorkout(e.target.checked)}
                    className="accent-indigo-600 rounded"
                  />
                  <span>برنامه تمرین</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] cursor-pointer text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={includeDiet}
                    onChange={e => setIncludeDiet(e.target.checked)}
                    className="accent-indigo-600 rounded"
                  />
                  <span>رژیم تغذیه</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] cursor-pointer text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={includeSupplements}
                    onChange={e => setIncludeSupplements(e.target.checked)}
                    className="accent-indigo-600 rounded"
                  />
                  <span>استک مکمل</span>
                </label>
              </div>
            </div>
          )}

          {/* Summary notice */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs flex items-start gap-2">
            <Icon name="sparkles" size={15} className="shrink-0 mt-0.5" />
            <span>
              با تایید، این الگو در پرونده شاگرد جایگزین شده و سوابق قبلی در تاریخچه برنامه شاگرد ثبت خواهد شد.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[var(--sep)] bg-[var(--surface-2)]/40 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer transition-colors"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 shadow-md cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Icon name="check" size={14} />
            <span>تایید و اعمال روی پرونده</span>
          </button>
        </div>
      </div>
    </div>
  )
}
