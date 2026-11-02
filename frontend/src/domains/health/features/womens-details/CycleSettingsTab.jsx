import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { CYCLE_MODES } from '../../lib/womens/womens-model.js'

/**
 * CycleSettingsTab
 * Form controls for physiological cycle duration, bleeding days, and pregnancy parameters.
 */
export default function CycleSettingsTab({
  mode,
  setMode,
  cycleLength,
  setCycleLength,
  periodLength,
  setPeriodLength,
  pregnancyWeek,
  setPregnancyWeek,
  dueDate,
  setDueDate
}) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="space-y-3.5">
      {/* Active Mode */}
      <div>
        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1.5">
          {isFa ? 'موقعیت و هدف فعلی چرخه:' : 'Current Cycle Mode:'}
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {CYCLE_MODES.map((m) => {
            const isSel = mode === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  isSel
                    ? 'bg-rose-500 border-rose-500 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200/60 dark:border-white/5 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="text-[11.5px] font-extrabold block">
                  {isFa ? m.titleFa : m.titleEn}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Cycle Length */}
      <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-white/5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
            {isFa ? 'طول دوره چرخه قاعدگی:' : 'Cycle Length:'}
          </span>
          <span className="text-[12.5px] font-black text-rose-500">
            {isFa ? `${toPersianDigits(cycleLength)} روز` : `${cycleLength} days`}
          </span>
        </div>
        <input
          type="range"
          min="21"
          max="45"
          value={cycleLength}
          onChange={(e) => setCycleLength(Number(e.target.value))}
          className="w-full accent-rose-500 cursor-pointer"
        />
      </div>

      {/* Period Length */}
      <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-white/5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
            {isFa ? 'طول دوره خونریزی:' : 'Period Bleeding Length:'}
          </span>
          <span className="text-[12.5px] font-black text-rose-500">
            {isFa ? `${toPersianDigits(periodLength)} روز` : `${periodLength} days`}
          </span>
        </div>
        <input
          type="range"
          min="3"
          max="10"
          value={periodLength}
          onChange={(e) => setPeriodLength(Number(e.target.value))}
          className="w-full accent-rose-500 cursor-pointer"
        />
      </div>

      {/* Pregnancy specific fields */}
      {mode === 'pregnant' && (
        <div className="bg-rose-50/50 dark:bg-rose-950/20 p-3 rounded-2xl border border-rose-200/50 dark:border-rose-900/30 space-y-2.5">
          <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 block">
            {isFa ? 'پارامترهای بارداری:' : 'Pregnancy Parameters:'}
          </span>
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold mb-1">
              <span className="text-slate-600 dark:text-slate-300">
                {isFa ? 'هفته بارداری:' : 'Pregnancy Week:'}
              </span>
              <span className="text-rose-600 dark:text-rose-400 font-extrabold">
                {isFa ? `هفته ${toPersianDigits(pregnancyWeek)}` : `Week ${pregnancyWeek}`}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="40"
              value={pregnancyWeek}
              onChange={(e) => setPregnancyWeek(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>
          <div>
            <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
              {isFa ? 'تاریخ تقریبی زایمان:' : 'Estimated Due Date:'}
            </label>
            <input
              type="text"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              placeholder="۱۵ آبان ۱۴۰۵"
              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 text-[11.5px] font-bold text-[#0A090A] dark:text-white outline-none focus:border-rose-500"
            />
          </div>
        </div>
      )}
    </div>
  )
}
