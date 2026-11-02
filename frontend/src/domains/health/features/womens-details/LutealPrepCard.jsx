import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { LUTEAL_PREP_ITEMS } from '../../lib/womens/womens-model.js'

/**
 * LutealPrepCard
 * Preparation countdown and checklist for upcoming period and PMS symptoms.
 */
export default function LutealPrepCard({
  day = 20,
  cycleLength = 28,
  prepState = {},
  onTogglePrep = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const daysToPeriod = Math.max(0, cycleLength - day + 1)
  const daysToPms = Math.max(0, daysToPeriod - 5)

  const readyCount = LUTEAL_PREP_ITEMS.filter((item) => prepState[item.id]).length

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/30 shadow-[0_2px_12px_rgba(139,92,246,0.04)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 flex items-center justify-center">
            <Icon name="calendar" size={15} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'آمادگی برای پریود' : 'Period Preparation'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400">
              {isFa ? 'تدارک ملزومات و کاهش تنش‌های پیش‌رو' : 'Countdown & essentials checklist'}
            </span>
          </div>
        </div>

        <span className="text-[10.5px] font-extrabold px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
          {toPersianDigits(readyCount)} {isFa ? `از ${toPersianDigits(LUTEAL_PREP_ITEMS.length)} آماده` : `of ${LUTEAL_PREP_ITEMS.length} ready`}
        </span>
      </div>

      {/* Dual Countdown */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 rounded-2xl p-2.5 text-center">
          <span className="text-[18px] font-black text-amber-600 dark:text-amber-400 block leading-tight">
            {toPersianDigits(daysToPms)}
          </span>
          <span className="text-[10.5px] font-bold text-amber-800 dark:text-amber-200 block mt-0.5">
            {isFa ? 'روز تا شروع PMS' : 'Days to PMS'}
          </span>
          <span className="text-[9px] text-amber-700/70 dark:text-amber-300/70 block mt-0.5">
            {isFa ? 'آغاز نوسانات خلقی' : 'Hormonal shift'}
          </span>
        </div>

        <div className="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/30 rounded-2xl p-2.5 text-center">
          <span className="text-[18px] font-black text-rose-600 dark:text-rose-400 block leading-tight">
            {toPersianDigits(daysToPeriod)}
          </span>
          <span className="text-[10.5px] font-bold text-rose-800 dark:text-rose-200 block mt-0.5">
            {isFa ? 'روز تا پریود' : 'Days to Period'}
          </span>
          <span className="text-[9px] text-rose-700/70 dark:text-rose-300/70 block mt-0.5">
            {isFa ? 'شروع خون‌ریزی' : 'Bleeding onset'}
          </span>
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-1.5">
        <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
          {isFa ? 'چک‌لیست آمادگی بدنی و روانی:' : 'Preparation checklist:'}
        </span>
        {LUTEAL_PREP_ITEMS.map((item) => {
          const isDone = !!prepState[item.id]
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTogglePrep(item.id)}
              className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-start transition-all cursor-pointer ${
                isDone
                  ? 'bg-purple-50/60 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/40'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/50 dark:border-white/5'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon
                  name={item.icon || 'shield'}
                  size={14}
                  className={isDone ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400'}
                />
                <span
                  className={`text-[11px] ${
                    isDone
                      ? 'line-through text-slate-400 dark:text-slate-500 font-medium'
                      : 'text-[#0A090A] dark:text-slate-200 font-semibold'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              <div
                className={`w-4 h-4 rounded-md border flex items-center justify-center text-[10px] ${
                  isDone
                    ? 'bg-purple-600 border-purple-600 text-white font-bold'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                }`}
              >
                {isDone && '✓'}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
