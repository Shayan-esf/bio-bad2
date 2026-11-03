import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function MedicalSupplementsHeader({
  isFa,
  activeItems,
  takenCount,
  openPicker,
}) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
      <div className="flex items-center gap-2.5 min-w-0">
        <CardIcon name="sparkles" tone="purple" size="md" />
        <div className="min-w-0">
          <h3 className="m-0 text-sm sm:text-base font-black text-[var(--label)] flex items-center gap-2 flex-wrap">
            <span>{isFa ? 'برنامه و رهگیری مکمل‌های ورزشی و دارویی' : 'Athletic & Health Supplements'}</span>
            <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[10px] font-mono">
              {toPersianDigits(activeItems.length)} مکمل
            </span>
          </h3>
          <p className="m-0 text-[11px] text-[var(--label-2)] mt-0.5">
            {activeItems.length === 0
              ? isFa
                ? 'بانک ۶۹ تایی مکمل‌ها با دوز و روش مصرف علمی'
                : 'Full 69-supplement bank with timings & dosages'
              : isFa
              ? `${toPersianDigits(takenCount)} از ${toPersianDigits(activeItems.length)} مکمل امروز مصرف شد`
              : `${takenCount} of ${activeItems.length} taken today`}
          </p>
        </div>
      </div>

      {/* Action Button: Opens bottom sheet picker */}
      <button
        type="button"
        onClick={openPicker}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black cursor-pointer transition-all shadow-xs active:scale-95"
      >
        <Icon name="plus" size={12} />
        <span>{isFa ? 'مکمل را انتخاب کنید...' : 'Choose Supplement...'}</span>
      </button>
    </div>
  )
}