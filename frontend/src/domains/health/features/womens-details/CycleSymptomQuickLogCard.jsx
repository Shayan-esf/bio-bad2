import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { SYMPTOM_ITEMS } from '../../lib/womens/womens-model.js'

/**
 * CycleSymptomQuickLogCard
 * One-tap symptom logging chips with instant local persistence
 */
export default function CycleSymptomQuickLogCard({
  selectedSymptoms = [],
  onToggleSymptom = () => {},
  onOpenFullLog = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const count = selectedSymptoms.length

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center shrink-0">
            <Icon name="checkSquare" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'ثبت سریع نشانه‌ها و علائم امروز' : 'Quick Symptom Log'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
              {count > 0
                ? (isFa ? `${toPersianDigits(count)} نشانه برای امروز ثبت شده` : `${count} symptoms logged today`)
                : (isFa ? 'نشانه‌های جسمی و روحی امروز را تپ کن' : 'Tap to log physical & mood symptoms')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenFullLog}
          className="text-[11px] font-bold text-rose-500 hover:text-rose-600 dark:text-rose-400 flex items-center gap-1 cursor-pointer"
        >
          <span>{isFa ? 'جزئیات بیشتر' : 'Full Diary'}</span>
          <Icon name="chevronLeft" size={13} />
        </button>
      </div>

      {/* 2. Symptom Chips Grid */}
      <div className="grid grid-cols-2 gap-2">
        {SYMPTOM_ITEMS.map((item) => {
          const isSelected = selectedSymptoms.includes(item.id)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleSymptom(item.id)}
              className={`p-2.5 rounded-2xl border text-start flex items-center gap-2.5 transition-all cursor-pointer active:scale-95 ${
                isSelected
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 shadow-2xs font-extrabold'
                  : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/50 dark:border-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-rose-500 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-white/5'
                }`}
              >
                <Icon name={item.icon} size={14} />
              </div>
              <span className="text-[11px] leading-tight block">
                {item.labelFa}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
