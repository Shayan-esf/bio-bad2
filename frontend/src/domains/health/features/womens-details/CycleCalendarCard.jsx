import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { calculateCyclePhase, CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * CycleCalendarCard
 * Full monthly/cycle grid calendar view displaying all days with phase colored indicators and logs
 */
export default function CycleCalendarCard({
  day = 14,
  selectedDay = 14,
  cycleLength = 28,
  loggedDays = [1, 2, 13, 14],
  onSelectDay = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const daysArray = Array.from({ length: cycleLength }, (_, i) => i + 1)

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'تقویم چرخه' : 'Cycle Calendar'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400 mt-0.5 block">
            {isFa ? 'نمای کلی دوره ۲۸ روزه همراه با وضعیت ثبت هر روز' : 'Full cycle view with daily status'}
          </span>
        </div>
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg">
          {toPersianDigits(cycleLength)} {isFa ? 'روزه' : 'days'}
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1.5 my-3">
        {daysArray.map((d) => {
          const phaseKey = calculateCyclePhase(d, cycleLength)
          const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
          const isSelected = d === selectedDay
          const isToday = d === day
          const hasLog = loggedDays.includes(d)

          return (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDay(d)}
              className={`h-11 rounded-xl flex flex-col items-center justify-center relative transition-all active:scale-95 cursor-pointer border ${
                isSelected
                  ? 'border-slate-900 dark:border-white shadow-xs font-black'
                  : 'border-slate-100 dark:border-white/5'
              }`}
              style={{
                backgroundColor: isSelected ? phase.bg : 'transparent'
              }}
            >
              {isToday && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              )}
              <span
                className={`text-[11.5px] leading-tight ${
                  isSelected
                    ? 'font-extrabold text-[#0A090A] dark:text-white'
                    : 'font-semibold text-slate-700 dark:text-slate-300'
                }`}
              >
                {toPersianDigits(d)}
              </span>

              {/* Phase colored accent line */}
              <span
                className="w-4 h-1 rounded-full mt-0.5"
                style={{ backgroundColor: phase.color }}
              />

              {/* Log dot indicator */}
              {hasLog && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-500" />
              )}
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/5 text-[10px] text-[#777677] dark:text-slate-400">
        {Object.values(CYCLE_PHASES).map((ph) => (
          <div key={ph.id} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ph.color }} />
            <span>{isFa ? ph.titleFa : ph.titleEn}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
