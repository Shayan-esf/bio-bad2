import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

const PMS_LEVELS_DATA = [
  { level: 0, labelFa: 'خبری نیست', labelEn: 'None', color: '#10B981' },
  { level: 1, labelFa: 'خفیف', labelEn: 'Mild', color: '#00B4D8' },
  { level: 2, labelFa: 'متوسط', labelEn: 'Moderate', color: '#FFB703' },
  { level: 3, labelFa: 'شدید', labelEn: 'Severe', color: '#FF7A45' },
  { level: 4, labelFa: 'خیلی شدید', labelEn: 'Very Severe', color: '#FF4D6D' }
]

const HISTORY_CYCLES = [2, 3, 2]

/**
 * PmsIntensityCard («شدت علائم امروز»)
 * 1:1 port of Flutter `PmsIntensityCard` from `cycle_phase_cards.dart`.
 * Answers whether today is worse than the same day in prior cycles
 * via 0-4 tactile buttons and a 3-cycle comparative historical bar chart.
 */
export default function PmsIntensityCard({
  day = 26,
  intensity = null,
  onSelectIntensity = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const average = HISTORY_CYCLES.reduce((a, b) => a + b, 0) / HISTORY_CYCLES.length
  const answered = intensity !== null && intensity !== undefined
  const worse = answered && intensity > average + 0.5
  const better = answered && intensity < average - 0.5

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'شدت علائم امروز' : 'Today’s Symptoms Intensity'}
        icon="gauge"
        tone="amber"
        showOpen={false}
        className="mb-1.5!"
        actions={
          <div className="px-2.5 py-1 rounded-full text-[9.5px] font-extrabold bg-[#FFB703]/12 text-[#FFB703]">
            {isFa ? `روز ${toPersianDigits(day)} چرخه` : `Cycle Day ${day}`}
          </div>
        }
      />

      <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0 mb-3">
        {isFa
          ? 'یک عدد در روز، تا بتوانی ماه بعد بگویی این ماه بدتر بود یا نه.'
          : 'Log once daily to compare whether this cycle is harder than baseline.'}
      </p>

      {/* 2. 5-Level Intensity Buttons Row */}
      <div className="grid grid-cols-5 gap-1.5 mb-3.5">
        {PMS_LEVELS_DATA.map((item) => {
          const selected = intensity === item.level
          const color = item.color

          return (
            <button
              key={item.level}
              type="button"
              onClick={() => onSelectIntensity(item.level)}
              className="py-2.5 px-1 rounded-[13px] flex flex-col items-center justify-center transition-all cursor-pointer border select-none focus:outline-none"
              style={{
                backgroundColor: selected ? `${color}1F` : 'var(--surface-2, #F7F7F7)',
                borderColor: selected ? color : 'transparent',
                borderWidth: '1.5px'
              }}
            >
              {/* Colored Dot Indicator */}
              <div
                className={`w-[9px] h-[9px] rounded-full transition-transform duration-200 ${
                  selected ? 'scale-120' : 'scale-100'
                }`}
                style={{
                  backgroundColor: selected ? color : `${color}59`
                }}
              />

              <span
                className={`mt-1.5 text-[8.5px] truncate max-w-full text-center ${
                  selected ? 'font-extrabold' : 'font-medium text-[#777677] dark:text-slate-400'
                }`}
                style={{ color: selected ? color : undefined }}
              >
                {isFa ? item.labelFa : item.labelEn}
              </span>
            </button>
          )
        })}
      </div>

      {/* 3. History Comparison Section */}
      <div className="p-3 rounded-[16px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 text-start">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400">
            {isFa ? 'همین روز، در سه چرخه‌ی گذشته' : 'Same day in previous 3 cycles'}
          </span>
          <span className="text-[9.5px] font-extrabold text-[#0A090A] dark:text-white">
            {isFa ? `میانگین ${toPersianDigits(average.toFixed(1))}` : `Average ${average.toFixed(1)}`}
          </span>
        </div>

        {/* Bar comparison row */}
        <div className="flex items-end justify-between gap-2 mb-2">
          {HISTORY_CYCLES.map((val, idx) => {
            const barHeight = 10 + val * 11
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-[6px] transition-all duration-300"
                  style={{
                    height: `${barHeight}px`,
                    backgroundColor: 'rgba(255, 183, 3, 0.35)'
                  }}
                />
                <span className="text-[8.5px] font-medium text-[#777677] dark:text-slate-400 truncate max-w-full">
                  {isFa ? `چرخه‌ی ${toPersianDigits(idx + 1)}` : `Cycle ${idx + 1}`}
                </span>
              </div>
            )
          })}

          {/* Today's Bar */}
          <div className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-[6px] transition-all duration-300"
              style={{
                height: !answered ? '6px' : `${10 + (intensity || 0) * 11}px`,
                backgroundColor: !answered ? '#ECECEE' : '#FFB703'
              }}
            />
            <span
              className={`text-[8.5px] truncate max-w-full ${
                answered
                  ? 'font-extrabold text-[#0A090A] dark:text-white'
                  : 'font-medium text-[#777677] dark:text-slate-400'
              }`}
            >
              {isFa ? 'امروز' : 'Today'}
            </span>
          </div>
        </div>

        {/* Trend Verdict Note */}
        {answered && (
          <div className="pt-2 mt-1 border-t border-black/5 dark:border-white/5 flex items-start gap-2">
            <div
              style={{
                color: worse ? '#FF4D6D' : better ? '#10B981' : '#777677'
              }}
              className="shrink-0 mt-0.5"
            >
              <Icon
                name={worse ? 'trendingUp' : better ? 'trendingDown' : 'trendingFlat'}
                size={14}
              />
            </div>

            <p className="text-[10px] leading-relaxed text-[#0A090A] dark:text-slate-200 m-0">
              {worse
                ? (isFa
                    ? 'امروز از این روزِ چرخه‌های قبلی سنگین‌تر است. اگر دو ماه پیاپی تکرار شد، ارزش دارد به پزشک بگویی.'
                    : 'Today is heavier than this day in prior cycles. If this repeats next month, discuss with physician.')
                : better
                ? (isFa
                    ? 'امروز از معمولِ این روز سبک‌تر است — هرچه این ماه تغییر داده‌ای، جواب داده.'
                    : 'Lighter than typical for this day — whatever adjustments you made this month are working.')
                : (isFa
                    ? 'در محدوده‌ی همیشگی همین روز از چرخه‌ات.'
                    : 'Within normal baseline range for this day.')}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
