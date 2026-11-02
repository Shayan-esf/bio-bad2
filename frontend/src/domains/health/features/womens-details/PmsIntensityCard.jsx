import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { PMS_INTENSITY_LEVELS } from '../../lib/womens/womens-model.js'

/**
 * PmsIntensityCard
 * Daily symptom severity rater with 3-cycle baseline comparison.
 */
export default function PmsIntensityCard({
  day = 26,
  intensity = 2,
  pastAvg = 2.3,
  onSelectIntensity = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isBetter = intensity < pastAvg - 0.4
  const isWorse = intensity > pastAvg + 0.4

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-amber-900/30 shadow-[0_2px_12px_rgba(255,183,3,0.05)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Icon name="bolt" size={15} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'شدت علائم پیش‌قاعدگی (PMS)' : 'PMS Intensity'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400">
              {isFa ? `روز ${toPersianDigits(day)} چرخه` : `Cycle Day ${day}`}
            </span>
          </div>
        </div>

        <span
          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
            isBetter
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : isWorse
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          {isBetter
            ? isFa ? 'بهتر از میانگین دوره‌های قبل' : 'Better than average'
            : isWorse
            ? isFa ? 'شدیدتر از میانگین دوره‌های قبل' : 'Higher than average'
            : isFa ? 'در دامنه همیشگی' : 'Typical baseline'}
        </span>
      </div>

      {/* 5-Level Selector Grid */}
      <div className="grid grid-cols-5 gap-1.5 mb-3">
        {PMS_INTENSITY_LEVELS.map((item) => {
          const isSel = item.level === intensity
          return (
            <button
              key={item.level}
              type="button"
              onClick={() => onSelectIntensity(item.level)}
              className={`p-2 rounded-xl flex flex-col items-center justify-center border text-center transition-all cursor-pointer ${
                isSel
                  ? 'bg-amber-500 text-white border-amber-600 font-extrabold shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/50 dark:border-white/5'
              }`}
            >
              <span className="text-[14px] font-black">{toPersianDigits(item.level)}</span>
              <span className="text-[9px] mt-0.5 leading-tight">{isFa ? item.label : item.level}</span>
            </button>
          )
        })}
      </div>

      {/* Description of active level */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-2.5 border border-slate-100 dark:border-white/5 text-[11px] text-slate-600 dark:text-slate-300">
        <span className="font-bold text-[#0A090A] dark:text-white">
          {PMS_INTENSITY_LEVELS[intensity]?.label}:{' '}
        </span>
        <span>{PMS_INTENSITY_LEVELS[intensity]?.desc}</span>
      </div>
    </div>
  )
}
