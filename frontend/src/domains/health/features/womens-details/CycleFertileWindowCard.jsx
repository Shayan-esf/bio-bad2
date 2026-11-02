import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * CycleFertileWindowCard
 * Fertility window, ovulation probability, and conception/protection guidance
 */
export default function CycleFertileWindowCard({
  day = 14,
  cycleLength = 28,
  mode = 'track'
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const ovulationDay = Math.round(cycleLength / 2)
  const isPeak = Math.abs(day - ovulationDay) <= 1
  const isFertile = day >= ovulationDay - 4 && day <= ovulationDay + 1

  return (
    <div className="rounded-[24px] bg-gradient-to-br from-white via-white to-cyan-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-cyan-950/20 border border-cyan-200/60 dark:border-cyan-900/30 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-500 flex items-center justify-center shrink-0">
            <Icon name="sun" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'پنجره باروری و تخمک‌گذاری' : 'Fertile Window & Ovulation'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
              {isFa
                ? `اوج تخمک‌گذاری: روز ${toPersianDigits(ovulationDay)} چرخه`
                : `Peak ovulation: Day ${ovulationDay}`}
            </span>
          </div>
        </div>

        <span
          className={`text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-lg border ${
            isPeak
              ? 'bg-cyan-500 text-white border-cyan-600'
              : isFertile
              ? 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-300 border-cyan-200/40'
              : 'bg-slate-100 text-slate-500 border-slate-200'
          }`}
        >
          {isPeak
            ? (isFa ? 'اوج باروری' : 'Peak Fertility')
            : isFertile
            ? (isFa ? 'احتمال باروری بالا' : 'High Fertility')
            : (isFa ? 'باروری متوسط / پایین' : 'Low / Moderate')}
        </span>
      </div>

      {/* Days of window pill row */}
      <div className="grid grid-cols-6 gap-1.5 my-3">
        {[-3, -2, -1, 0, 1, 2].map((offset) => {
          const targetDay = ovulationDay + offset
          const isCurrent = targetDay === day
          const isTargetPeak = offset === 0

          return (
            <div
              key={offset}
              className={`p-1.5 rounded-xl text-center border flex flex-col items-center justify-center ${
                isCurrent
                  ? 'bg-cyan-500 text-white border-cyan-600 shadow-xs'
                  : isTargetPeak
                  ? 'bg-cyan-50 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-300 border-cyan-300/60'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/60 dark:border-white/5'
              }`}
            >
              <span className="text-[8.5px] opacity-75 block">
                {isTargetPeak ? (isFa ? 'اوج' : 'Peak') : `روز ${toPersianDigits(targetDay)}`}
              </span>
              <span className="text-[12px] font-black leading-tight mt-0.5">
                {toPersianDigits(targetDay)}
              </span>
            </div>
          )
        })}
      </div>

      {/* Mode-specific guidance */}
      <div className="rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-white/5 p-2.5 flex items-start gap-2">
        <Icon name="heart" size={14} className="text-cyan-500 shrink-0 mt-0.5" />
        <div className="text-[10px] leading-relaxed text-[#777677] dark:text-slate-300">
          {mode === 'conceive' && (
            <span>
              {isFa
                ? 'در حالت اقدام به بارداری: این بازه ۴۸ ساعته بالاترین بخت موفقیت لقاح را دارد.'
                : 'Conception mode: this 48-hour window has maximum probability.'}
            </span>
          )}
          {mode === 'prevent' && (
            <span>
              {isFa
                ? 'در حالت پیشگیری: در طول این پنجره باروری، رعایت کامل پروتکل‌های محافظتی ضروری است.'
                : 'Prevention mode: strict barrier protection advised during this window.'}
            </span>
          )}
          {mode !== 'conceive' && mode !== 'prevent' && (
            <span>
              {isFa
                ? 'استروژن در بالاترین غلظت ماهانه است؛ انرژی عضلانی، انگیزه و قدرت انفجاری در اوج قرار دارد.'
                : 'Estrogen peak maximizes muscular power and neuromuscular readiness.'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
