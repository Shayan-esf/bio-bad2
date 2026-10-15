import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'
import { MEDICAL_SUPPLEMENTS_CATALOG } from '../../../../../lib/nutrition/nutrition.js'

export default function NutritionMedicalSupplementsSection({
  activeMedicalSupplements = [],
  dayLog = {},
  onToggleDayMedicalSupplement,
  onToggleActiveMedicalSupplement,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [showCatalog, setShowCatalog] = useState(false)

  const takenList = dayLog.medicalSupplements || []

  // Active items objects
  const activeItems = useMemo(() => {
    return MEDICAL_SUPPLEMENTS_CATALOG.filter(m => activeMedicalSupplements.includes(m.id))
  }, [activeMedicalSupplements])

  // Inactive items available to add
  const availableToAdd = useMemo(() => {
    return MEDICAL_SUPPLEMENTS_CATALOG.filter(m => !activeMedicalSupplements.includes(m.id))
  }, [activeMedicalSupplements])

  const takenCount = activeItems.filter(m => takenList.includes(m.id)).length

  /* State A: Placeholder slot when user has not added any medical supplements yet */
  if (activeItems.length === 0) {
    return (
      <div className="card p-5 mb-5 rounded-2xl bg-[var(--surface)] border border-dashed border-purple-500/30 dark:border-purple-500/20 shadow-xs relative overflow-hidden">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <CardIcon name="sparkles" tone="purple" size="md" />
            <div>
              <h3 className="m-0 text-[15px] font-bold text-[var(--label)] flex items-center gap-1.5">
                <span>{isFa ? 'مکمل‌های دارویی، سلامتی و ریکاوری' : 'Therapeutic & Recovery Supplements'}</span>
                <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-bold">
                  {isFa ? 'اختیاری' : 'Optional'}
                </span>
              </h3>
              <p className="m-0 text-[12px] text-[var(--label-2)]">
                {isFa
                  ? 'جایگاه اختصاصی مکمل‌های خواب، مفاصل، ایمنی و کنترل کورتیزول'
                  : 'Slot for sleep, joints, cortisol & wellness supplements'}
              </p>
            </div>
          </div>
        </div>

        <p className="text-[12px] text-[var(--label-2)] mb-4 leading-relaxed">
          {isFa
            ? 'هنوز مکملی دارویی به برنامه خود اضافه نکرده‌اید. با انتخاب هر یک از مکمل‌های زیر، بخش رهگیری روزانه آن در این قسمت فعال می‌شود:'
            : 'No therapeutic supplements active yet. Tap any supplement below to add it to your daily tracking slot:'}
        </p>

        {/* Catalog of ready-to-add medical supplements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {availableToAdd.map(item => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between gap-2.5 hover:border-purple-500/30 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[13px] font-bold text-[var(--label)]">{item.title}</span>
                    <span className="text-[11px] font-mono text-purple-500 font-semibold">({item.dose})</span>
                  </div>
                  <p className="m-0 mt-0.5 text-[11px] text-[var(--label-3)] leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                <span className="text-[10px] text-[var(--label-2)] flex items-center gap-1">
                  <Icon name="clock" style={{ fontSize: 11 }} />
                  <span>{item.timing}</span>
                </span>

                <button
                  type="button"
                  onClick={() => onToggleActiveMedicalSupplement(item.id)}
                  className="px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 text-purple-600 dark:text-purple-400 font-bold text-[11px] cursor-pointer transition-colors flex items-center gap-1"
                >
                  <span>+</span>
                  <span>{isFa ? 'افزودن به روتین' : 'Add to Routine'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  /* State B: User has active medical supplements */
  return (
    <div className="card purple p-5 mb-5 rounded-2xl bg-[var(--surface)] border border-purple-500/20 shadow-xs relative overflow-hidden backdrop-blur-xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <CardIcon name="sparkles" tone="purple" size="md" />
          <div>
            <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
              {isFa ? 'مکمل‌های دارویی و ریکاوری امروز' : 'Today Therapeutic Supplements'}
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)]">
              {isFa
                ? `${toPersianDigits(takenCount)} از ${toPersianDigits(activeItems.length)} مکمل دارویی مصرف شد`
                : `${takenCount} of ${activeItems.length} taken today`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCatalog(v => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[11px] font-semibold text-[var(--label)] border border-black/5 dark:border-white/5 transition-colors cursor-pointer"
        >
          <Icon name={showCatalog ? 'cross' : 'plus'} style={{ fontSize: 11 }} />
          <span>{showCatalog ? (isFa ? 'بستن' : 'Close') : (isFa ? 'افزودن بیشتر' : 'Add More')}</span>
        </button>
      </div>

      {/* Active Items Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
        {activeItems.map(item => {
          const isTaken = takenList.includes(item.id)
          return (
            <div
              key={item.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                isTaken
                  ? 'bg-purple-500/10 border-purple-500/30'
                  : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10'
              }`}
              onClick={() => onToggleDayMedicalSupplement(item.id)}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  aria-label={isTaken ? 'Mark not taken' : 'Mark taken'}
                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-bold transition-all shrink-0 ${
                    isTaken ? 'bg-purple-500 text-white shadow-xs' : 'bg-black/10 dark:bg-white/10 text-transparent'
                  }`}
                >
                  ✓
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[13px] font-bold truncate ${isTaken ? 'text-purple-600 dark:text-purple-400' : 'text-[var(--label)]'}`}>
                      {item.title}
                    </span>
                    <span className="text-[10px] text-[var(--label-3)]">({item.dose})</span>
                  </div>
                  <span className="text-[10px] text-[var(--label-2)] flex items-center gap-1 mt-0.5">
                    <Icon name="clock" style={{ fontSize: 10 }} />
                    <span>{item.timing}</span>
                  </span>
                </div>
              </div>

              {/* Remove from active routine button */}
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  onToggleActiveMedicalSupplement(item.id)
                }}
                className="w-6 h-6 rounded-md text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                title={isFa ? 'حذف از روتین مکمل‌ها' : 'Remove from routine'}
              >
                <Icon name="trash" style={{ fontSize: 11 }} />
              </button>
            </div>
          )
        })}
      </div>

      {/* Catalog drawer when expanding to add more */}
      {showCatalog && availableToAdd.length > 0 && (
        <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
          <span className="text-[12px] font-bold text-[var(--label)] block mb-2.5">
            {isFa ? 'سایر مکمل‌های دارویی پیشنهادی:' : 'Other Available Supplements:'}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {availableToAdd.map(item => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-[12px] font-bold text-[var(--label)] truncate block">{item.title}</span>
                  <span className="text-[10px] text-[var(--label-3)] truncate block">{item.dose} • {item.timing}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleActiveMedicalSupplement(item.id)}
                  className="px-2 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 text-purple-600 dark:text-purple-400 font-bold text-[10px] cursor-pointer shrink-0"
                >
                  + {isFa ? 'فعال‌سازی' : 'Activate'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
