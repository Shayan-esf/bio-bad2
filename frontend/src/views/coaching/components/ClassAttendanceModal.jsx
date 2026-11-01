import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ClassAttendanceModal({
  isOpen,
  onClose,
  selectedClass,
  onClassSessionComplete,
}) {
  if (!isOpen || !selectedClass) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--sep)] shadow-lg rounded-2xl p-5 w-full max-w-lg space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
          <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
            حضور و غیاب: {selectedClass.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
          >
            <Icon name="x" size={17} />
          </button>
        </div>

        <p className="text-xs text-[var(--label-3)] m-0 leading-relaxed">
          با تایید حضور، یک جلسه از پکیج اعضای حاضر کسر شده و آمار هفتگی کلاس به‌روزرسانی می‌شود.
        </p>

        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-[var(--label-3)]">ظرفیت کل:</span>
            <span className="font-bold">{toPersianDigits(selectedClass.capacity)} نفر</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--label-3)]">ثبت‌نام شده:</span>
            <span className="font-bold text-blue-600">{toPersianDigits(selectedClass.booked)} نفر</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--label-3)]">لیست انتظار:</span>
            <span className="font-bold text-amber-600">{toPersianDigits(selectedClass.waitlistCount)} نفر</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
          >
            بستن
          </button>
          <button
            type="button"
            onClick={() => {
              onClassSessionComplete(selectedClass.id)
              onClose()
            }}
            className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer"
          >
            ثبت حضور کل و کسر سهمیه
          </button>
        </div>
      </div>
    </div>
  )
}
