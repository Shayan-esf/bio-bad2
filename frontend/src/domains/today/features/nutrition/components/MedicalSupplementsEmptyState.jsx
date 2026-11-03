import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function MedicalSupplementsEmptyState({ openPicker }) {
  return (
    <div className="p-5 rounded-2xl bg-purple-500/5 border border-dashed border-purple-500/30 text-center space-y-2.5">
      <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center mx-auto text-lg">
        💊
      </div>
      <div className="text-xs font-bold text-[var(--label)]">
        هنوز مکملی به روتین روزانه خود اضافه نکرده‌اید.
      </div>
      <p className="text-[11px] text-[var(--label-3)] max-w-sm mx-auto">
        با زدن دکمه «مکمل را انتخاب کنید...» از میان ۶۹ مکمل استاندارد (پروتئین وی، کراتین، ویتامین‌ها و...) مکمل‌های دلخواه را اضافه کنید.
      </p>
      <button
        type="button"
        onClick={openPicker}
        className="px-4 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-bold cursor-pointer hover:bg-purple-500 transition-colors inline-flex items-center gap-1.5"
      >
        <Icon name="sparkles" size={13} />
        <span>جست و جوی مکمل</span>
      </button>
    </div>
  )
}