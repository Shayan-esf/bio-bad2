import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { FLOW_LEVELS } from '../../lib/womens/womens-model.js'

/**
 * CyclePeriodFlowCard
 * Active bleeding tracker: flow intensity, pad count estimate, and iron depletion alert
 */
export default function CyclePeriodFlowCard({
  day = 1,
  periodLength = 5,
  currentFlow = 'medium',
  onSelectFlow = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const daysLeft = Math.max(0, periodLength - day)
  const isHeavy = currentFlow === 'heavy'

  return (
    <div className="rounded-[24px] bg-gradient-to-br from-white via-white to-rose-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/20 border border-rose-200/60 dark:border-rose-900/30 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center shrink-0">
            <Icon name="droplet" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? `روز ${toPersianDigits(day)} پریود` : `Period Day ${day}`}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
              {daysLeft > 0
                ? (isFa ? `${toPersianDigits(daysLeft)} روز تقریبی تا پایان خون‌ریزی` : `${daysLeft} days remaining`)
                : (isFa ? 'روزهای پایانی دوره' : 'Final days of period')}
            </span>
          </div>
        </div>

        <span className="text-[10.5px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-lg border border-rose-200/40 dark:border-rose-900/30">
          {isFa ? 'شدت جریان' : 'Flow Level'}
        </span>
      </div>

      {/* 2. Flow Level Buttons */}
      <div className="grid grid-cols-4 gap-1.5 mb-3">
        {FLOW_LEVELS.map((lvl) => {
          const isSelected = currentFlow === lvl.id
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => onSelectFlow(lvl.id)}
              className={`p-2 rounded-xl text-center transition-all cursor-pointer border flex flex-col items-center justify-between ${
                isSelected
                  ? 'bg-rose-500 text-white border-rose-600 shadow-xs scale-[1.02]'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/60 dark:border-white/5 hover:bg-slate-50'
              }`}
            >
              {/* Bars representation */}
              <div className="flex items-end justify-center gap-0.5 h-4 mb-1.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all ${
                      i < lvl.bars
                        ? isSelected
                          ? 'bg-white'
                          : 'bg-rose-500'
                        : isSelected
                        ? 'bg-rose-400'
                        : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                    style={{ height: `${(i + 1) * 3 + 3}px` }}
                  />
                ))}
              </div>

              <span className="text-[10.5px] font-extrabold leading-tight block">
                {lvl.labelFa}
              </span>
            </button>
          )
        })}
      </div>

      {/* 3. Detail & Iron loss guidance */}
      <div className="rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-white/5 p-2.5 flex items-start gap-2">
        <Icon
          name={isHeavy ? 'alertTriangle' : 'info'}
          size={14}
          className={`shrink-0 mt-0.5 ${isHeavy ? 'text-amber-500' : 'text-slate-400'}`}
        />
        <div className="text-[10px] leading-relaxed">
          <span className="font-bold text-slate-800 dark:text-slate-200 block mb-0.5">
            {FLOW_LEVELS.find((l) => l.id === currentFlow)?.descFa}
          </span>
          <span className="text-[#777677] dark:text-slate-400">
            {isHeavy
              ? (isFa ? 'شدت بالا نیازمند هیدراتاسیون بیشتر، دمنوش زنجبیل و مصرف مکمل آهن است.' : 'High flow: supplement iron & hydrate.')
              : (isFa ? 'حرکات موبیلیتی سبک و استراحت باکیفیت به ریکاوری رحم کمک شایانی می‌کند.' : 'Gentle mobility aids recovery.')}
          </span>
        </div>
      </div>
    </div>
  )
}
