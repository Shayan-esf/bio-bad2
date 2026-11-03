import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

const FLOW_LEVELS_DATA = [
  { id: 'spotting', label: 'لکه‌بینی', labelEn: 'Spotting', detail: 'بدون نیاز به تعویض', bars: 1 },
  { id: 'light', label: 'کم', labelEn: 'Light', detail: 'یک تا دو پد در روز', bars: 2 },
  { id: 'medium', label: 'متوسط', labelEn: 'Medium', detail: 'سه تا چهار پد در روز', bars: 3 },
  { id: 'heavy', label: 'زیاد', labelEn: 'Heavy', detail: 'پنج پد یا بیشتر', bars: 4 },
]

/**
 * CyclePeriodFlowCard («روزهای پریود»)
 * 1:1 port of Flutter `PeriodFlowCard` from `cycle_phase_cards.dart`.
 * Answers which day of the bleed this is, renders segmented progress bars,
 * provides 4-drop tactile flow rating, and alerts on heavy iron loss.
 */
export default function CyclePeriodFlowCard({
  day = 1,
  periodLength = 5,
  currentFlow = 'medium',
  onSelectFlow = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const left = Math.max(0, periodLength - day)
  const isHeavy = currentFlow === 'heavy'
  const currentFlowObj = FLOW_LEVELS_DATA.find((l) => l.id === currentFlow) || FLOW_LEVELS_DATA[2]

  return (
    <div className="rounded-[24px] bg-gradient-to-bl from-white to-[#FFF4F6] dark:from-slate-900 dark:to-rose-950/20 border border-rose-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-[26px] h-[26px] rounded-full bg-[#FF4D6D]/14 text-[#FF4D6D] flex items-center justify-center shrink-0">
            <Icon name="drop" size={13} />
          </div>

          <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'روزهای پریود' : 'Period Days'}
          </h4>
        </div>

        <div className="px-2.5 py-1 rounded-full bg-[#FF4D6D]/12 text-[#FF4D6D] text-[9.5px] font-extrabold">
          {left === 0
            ? (isFa ? 'روز آخر' : 'Last day')
            : (isFa ? `${toPersianDigits(left)} روز دیگر` : `${left} days left`)}
        </div>
      </div>

      {/* 2. Days of the bleed segmented bars row */}
      <div className="flex items-end justify-between gap-1.5 mb-3.5">
        {Array.from({ length: periodLength }).map((_, i) => {
          const index = i + 1
          const isCurrent = index === day
          const isPast = index < day

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-[9px] transition-all duration-250"
                style={{
                  height: isCurrent ? '30px' : '22px',
                  backgroundColor: isPast
                    ? 'rgba(255, 77, 109, 0.55)'
                    : isCurrent
                    ? '#FF4D6D'
                    : 'rgba(255, 77, 109, 0.14)'
                }}
              />
              <span
                className={`text-[9px] ${
                  isCurrent
                    ? 'font-extrabold text-[#0A090A] dark:text-white'
                    : 'font-medium text-[#777677] dark:text-slate-400'
                }`}
              >
                {toPersianDigits(index)}
              </span>
            </div>
          )
        })}
      </div>

      {/* 3. Question */}
      <span className="text-[11px] font-bold text-[#0A090A] dark:text-white block mb-2">
        {isFa ? 'امروز چقدر بود؟' : 'How heavy was today?'}
      </span>

      {/* 4. Flow Level Tiles */}
      <div className="grid grid-cols-4 gap-1.5 mb-3">
        {FLOW_LEVELS_DATA.map((level) => {
          const selected = level.id === currentFlow

          return (
            <button
              key={level.id}
              type="button"
              onClick={() => onSelectFlow(level.id)}
              className="py-2.5 px-1 rounded-[14px] flex flex-col items-center justify-center transition-all cursor-pointer border select-none focus:outline-none"
              style={{
                backgroundColor: selected ? 'rgba(255, 77, 109, 0.12)' : 'var(--surface-2, #F7F7F7)',
                borderColor: selected ? '#FF4D6D' : 'transparent',
                borderWidth: selected ? '1.5px' : '1px'
              }}
            >
              {/* 4 droplets */}
              <div className="flex items-center justify-center gap-0.5 mb-1.5">
                {Array.from({ length: 4 }).map((_, di) => {
                  const dropIdx = di + 1
                  const filled = dropIdx <= level.bars
                  return (
                    <div
                      key={di}
                      style={{
                        color: filled
                          ? selected
                            ? '#FF4D6D'
                            : 'rgba(255, 77, 109, 0.55)'
                          : '#ECECEE'
                      }}
                    >
                      <Icon name="drop" size={9} />
                    </div>
                  )
                })}
              </div>

              <span
                className={`text-[9.5px] truncate max-w-full text-center ${
                  selected ? 'font-extrabold text-[#FF4D6D]' : 'font-medium text-[#777677] dark:text-slate-400'
                }`}
              >
                {isFa ? level.label : level.labelEn}
              </span>
            </button>
          )
        })}
      </div>

      {/* 5. Health Insight Alert Box */}
      <div
        className="p-3 rounded-[16px] flex items-start gap-2 transition-all"
        style={{
          backgroundColor: isHeavy ? 'rgba(255, 183, 3, 0.1)' : 'rgba(16, 185, 129, 0.1)'
        }}
      >
        <div style={{ color: isHeavy ? '#FFB703' : '#10B981' }} className="shrink-0 mt-0.5">
          <Icon name={isHeavy ? 'warning' : 'checkCircle'} size={15} />
        </div>

        <p
          className="text-[10px] leading-relaxed font-bold m-0"
          style={{ color: isHeavy ? '#B45309' : '#0A090A' }}
        >
          {isHeavy
            ? (isFa
                ? 'خونریزی زیاد، ذخیره‌ی آهن را سریع خالی می‌کند. اگر بیشتر از دو روز در این حد بود یا هر ساعت پد عوض کردی، ارزش دارد به پزشک بگویی.'
                : 'Heavy bleeding depletes iron quickly. If it lasts > 2 days or requires hourly changes, consult your physician.')
            : (isFa
                ? `${currentFlowObj.detail} — در محدوده‌ی طبیعی است. آهن امروزت را فراموش نکن.`
                : `${currentFlowObj.detail} — within healthy baseline range.`)}
        </p>
      </div>
    </div>
  )
}
