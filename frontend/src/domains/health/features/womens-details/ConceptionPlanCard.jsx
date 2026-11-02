import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * ConceptionPlanCard
 * Specialized tracking card for conception mode: attempts logging,
 * cycles trying counter, and fertile window alignment.
 */
export default function ConceptionPlanCard({
  day = 14,
  cycleLength = 28,
  cyclesTrying = 3,
  attemptDays = [12, 14],
  onToggleAttempt = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const ovulationDay = cycleLength - 14
  const windowStart = ovulationDay - 5
  const windowEnd = ovulationDay + 1

  const inWindow = day >= windowStart && day <= windowEnd
  const isAttemptLogged = attemptDays.includes(day)

  const thresholdAdvice =
    cyclesTrying >= 12
      ? isFa
        ? 'بیش از یک سال تلاش؛ زمان مناسب برای مشاوره تکمیلی با متخصص باروری.'
        : 'Over 12 cycles of trying; recommended time for fertility specialist consultation.'
      : isFa
      ? 'تا ۱۲ چرخه تلاش (زیر ۳۵ سال) کاملاً در دامنه طبیعی فیزیولوژیک قرار دارد.'
      : 'Up to 12 cycles is medically typical for healthy conception.'

  return (
    <div className="rounded-[24px] bg-gradient-to-br from-white to-sky-50/50 dark:from-slate-900 dark:to-sky-950/20 border border-sky-100 dark:border-sky-900/30 shadow-[0_2px_12px_rgba(0,180,216,0.06)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 flex items-center justify-center">
            <Icon name="heart" size={15} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'مسیر اقدام به بارداری' : 'Conception Journey'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400">
              {isFa ? 'پایش هدفمند روزهای باروری و ثبت نزدیکی' : 'Fertile window tracking & attempt log'}
            </span>
          </div>
        </div>

        <span className="text-[10.5px] font-extrabold px-2.5 py-1 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300">
          {isFa ? `چرخه ${toPersianDigits(cyclesTrying)} تلاش` : `Cycle ${cyclesTrying} Trying`}
        </span>
      </div>

      {/* Today Window Status */}
      <div
        className={`p-3 rounded-2xl border mb-3 flex items-center justify-between gap-3 ${
          inWindow
            ? 'bg-sky-500/10 border-sky-500/30 text-sky-950 dark:text-sky-100'
            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/50 dark:border-white/5'
        }`}
      >
        <div>
          <span className="text-[12px] font-extrabold block">
            {inWindow
              ? isFa
                ? 'امروز در پنجره طلایی باروری است!'
                : 'Today is in the Prime Fertile Window!'
              : isFa
              ? 'خارج از پنجره اوج تخمک‌گذاری'
              : 'Outside Peak Conception Window'}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
            {isFa
              ? `پنجره مناسب این دوره: روزهای ${toPersianDigits(windowStart)} تا ${toPersianDigits(windowEnd)}`
              : `Recommended window: Days ${windowStart} to ${windowEnd}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleAttempt(day)}
          className={`px-3.5 py-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-xs ${
            isAttemptLogged
              ? 'bg-sky-600 text-white'
              : 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-300 border border-sky-300 dark:border-sky-800'
          }`}
        >
          <Icon name="heart" size={13} />
          <span>
            {isAttemptLogged
              ? isFa ? 'ثبت شد' : 'Logged'
              : isFa ? 'ثبت اقدام امروز' : 'Log Attempt'}
          </span>
        </button>
      </div>

      {/* Attempt History in Window */}
      <div className="mb-3">
        <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
          {isFa ? 'روزهای پنجره باروری و ثبت اقدام:' : 'Conception Window Attempts:'}
        </span>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: windowEnd - windowStart + 1 }, (_, i) => windowStart + i).map((d) => {
            const hasAtt = attemptDays.includes(d)
            const isToday = d === day
            return (
              <button
                key={d}
                type="button"
                onClick={() => onToggleAttempt(d)}
                className={`py-2 rounded-xl flex flex-col items-center justify-center border text-[10px] transition-all cursor-pointer ${
                  hasAtt
                    ? 'bg-sky-500 text-white border-sky-600 font-bold'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/60 dark:border-white/5'
                } ${isToday ? 'ring-2 ring-sky-400' : ''}`}
              >
                <span>{toPersianDigits(d)}</span>
                <span className="text-[8px] mt-0.5 opacity-80">
                  {hasAtt ? '✓' : '—'}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Clinical advice */}
      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed m-0 border-t border-slate-100 dark:border-white/5 pt-2">
        {thresholdAdvice}
      </p>
    </div>
  )
}
