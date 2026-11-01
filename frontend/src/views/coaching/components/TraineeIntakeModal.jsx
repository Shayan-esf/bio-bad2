import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function TraineeIntakeModal({
  isOpen,
  onClose,
  intakeForm,
  setIntakeForm,
  onAddTrainee,
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--sep)] shadow-lg rounded-2xl p-5 w-full max-w-md space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
          <h3 className="text-sm font-extrabold text-[var(--label)] m-0">ثبت شاگرد جدید</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
          >
            <Icon name="x" size={17} />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">نام و نام خانوادگی:</label>
            <input
              type="text"
              value={intakeForm.name}
              onChange={e => setIntakeForm(f => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">سن:</label>
              <input
                type="number"
                value={intakeForm.age}
                onChange={e => setIntakeForm(f => ({ ...f, age: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">شماره تماس:</label>
              <input
                type="text"
                value={intakeForm.phone}
                onChange={e => setIntakeForm(f => ({ ...f, phone: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">هدف ورزشی:</label>
            <input
              type="text"
              value={intakeForm.goal}
              onChange={e => setIntakeForm(f => ({ ...f, goal: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">سطح عضویت:</label>
              <select
                value={intakeForm.tier}
                onChange={e => setIntakeForm(f => ({ ...f, tier: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
              >
                <option value="private">VIP خصوصی</option>
                <option value="semi_private">نیمه‌خصوصی</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">جلسات پکیج:</label>
              <input
                type="number"
                value={intakeForm.packageSessions}
                onChange={e => setIntakeForm(f => ({ ...f, packageSessions: Number(e.target.value) }))}
                className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={() => {
              if (!intakeForm.name.trim()) return
              onAddTrainee(intakeForm)
              onClose()
            }}
            className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black shadow-xs cursor-pointer"
          >
            ثبت شاگرد
          </button>
        </div>
      </div>
    </div>
  )
}
