import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { calculateCyclePhase, CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * CycleCalendarCard («تقویم چرخه»)
 * 1:1 port of Flutter `CycleCalendarCard` from `cycle_mode_cards.dart`.
 * Full 7-column grid view of the cycle with phase tinting, today ring,
 * and logged-day indicator dots.
 */
export default function CycleCalendarCard({
  day = 14,
  selectedDay = 14,
  cycleLength = 28,
  loggedDays = [1, 2, 13, 14],
  onSelectDay = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const rows = Math.ceil(cycleLength / 7)
  const loggedSet = new Set(loggedDays)

  const phaseList = ['period', 'follicular', 'ovulation', 'luteal', 'pms']

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'تقویم چرخه' : 'Cycle Calendar'}
        icon="calendar"
        tone="pink"
        showOpen={false}
        className="mb-1.5!"
        actions={
          <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400">
            {isFa ? `${toPersianDigits(cycleLength)} روز` : `${cycleLength} days`}
          </span>
        }
      />

      <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0 mb-3">
        {isFa
          ? 'کل چرخه در یک نگاه. نقطه‌ی زیر هر روز یعنی برایش چیزی ثبت شده.'
          : 'Full cycle at a glance. Dot beneath each day marks a logged self-report.'}
      </p>

      {/* 2. 7-Column Days Grid */}
      <div className="space-y-1 mb-3">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid grid-cols-7 gap-1">
            {Array.from({ length: 7 }).map((_, cIdx) => {
              const val = rIdx * 7 + cIdx + 1
              if (val > cycleLength) {
                return <div key={cIdx} className="h-[38px]" />
              }

              const pKey = calculateCyclePhase(val, cycleLength)
              const phase = CYCLE_PHASES[pKey] || CYCLE_PHASES.ovulation
              const isToday = val === day
              const isSelected = val === selectedDay
              const isLogged = loggedSet.has(val)

              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onSelectDay(val)}
                  aria-pressed={isSelected}
                  aria-label={isFa ? `روز ${toPersianDigits(val)} — ${phase.name}` : `Day ${val} — ${phase.titleEn}`}
                  className="h-[42px] flex flex-col items-center justify-center cursor-pointer select-none active:scale-95 transition-transform focus:outline-none"
                >
                  <div
                    className="w-full h-[30px] rounded-[10px] flex items-center justify-center transition-all duration-200"
                    style={{
                      backgroundColor: isSelected
                        ? phase.color
                        : isToday
                        ? `${phase.color}CC`
                        : `${phase.color}1F`,
                      border: isToday
                        ? '1.5px solid rgba(10, 9, 10, 0.5)'
                        : isSelected
                        ? `1.5px solid ${phase.color}`
                        : '1.5px solid transparent'
                    }}
                  >
                    <span
                      className={`text-[11px] tabular-nums ${
                        isSelected || isToday
                          ? 'font-black text-white'
                          : 'font-bold text-[#0A090A] dark:text-white'
                      }`}
                    >
                      {toPersianDigits(val)}
                    </span>
                  </div>

                  {/* Logged day dot */}
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-[3px] transition-all"
                    style={{
                      backgroundColor: isLogged ? phase.color : 'transparent'
                    }}
                  />
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {/* 3. Legend */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pt-1">
        {phaseList.map((pKey) => {
          const cfg = CYCLE_PHASES[pKey]
          return (
            <div key={pKey} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: cfg.color }}
              />
              <span className="text-[9px] text-[#777677] dark:text-slate-400">
                {cfg.name}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
