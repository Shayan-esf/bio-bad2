import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

const PREP_ITEMS = [
  { id: 'supplies', icon: 'shoppingBag', labelFa: 'پد یا تامپون کافی', labelEn: 'Adequate pads or tampons' },
  { id: 'iron', icon: 'drop', labelFa: 'مکمل آهن در خانه', labelEn: 'Iron supplements at home' },
  { id: 'painkiller', icon: 'pill', labelFa: 'مسکن همیشگی‌ات', labelEn: 'Usual pain relief medication' },
  { id: 'calendar', icon: 'calendar', labelFa: 'جلسه‌ی سنگین را جابه‌جا کن', labelEn: 'Reschedule demanding sessions' },
  { id: 'sleep', icon: 'moon', labelFa: 'دو شب زودتر خوابیدن', labelEn: 'Two nights earlier bedtime' }
]

/**
 * LutealPrepCard («آماده‌شدن برای پریود»)
 * 1:1 port of Flutter `LutealPrepCard` from `cycle_phase_cards.dart`.
 * Dual countdowns (days to PMS symptoms & days to bleeding) + 5 essential prep chips.
 */
export default function LutealPrepCard({
  day = 20,
  cycleLength = 28,
  prepState = {},
  onTogglePrep = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const toPeriod = Math.max(0, Math.min(cycleLength, cycleLength - day + 1))
  const toSymptoms = Math.max(0, Math.min(cycleLength, toPeriod - 5))

  const ready = PREP_ITEMS.filter((item) => prepState[item.id]).length

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'آماده‌شدن برای پریود' : 'Preparing for Period'}
        icon="moon"
        tone="purple"
        showOpen={false}
        className="mb-3!"
        actions={
          <div className="px-2.5 py-1 rounded-full text-[9.5px] font-extrabold bg-[#8B5CF6]/12 text-[#8B5CF6]">
            {isFa
              ? `${toPersianDigits(ready)} از ${toPersianDigits(PREP_ITEMS.length)} آماده`
              : `${ready} of ${PREP_ITEMS.length} ready`}
          </div>
        }
      />

      {/* 2. Dual Countdown Row */}
      <div className="grid grid-cols-2 gap-2.5 mb-3.5">
        {/* Days to PMS symptoms */}
        <div className="p-3 rounded-[16px] bg-[#FFB703]/10 text-start flex flex-col justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-black leading-tight text-[#FFB703]">
              {toSymptoms === 0 ? (isFa ? 'امروز' : 'Today') : toPersianDigits(toSymptoms)}
            </span>
            {toSymptoms > 0 && (
              <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
                {isFa ? 'روز' : 'days'}
              </span>
            )}
          </div>
          <span className="text-[10.5px] font-extrabold text-[#0A090A] dark:text-white mt-1 block">
            {isFa ? 'تا شروع علائم' : 'Until symptoms begin'}
          </span>
          <span className="text-[8.5px] leading-relaxed text-[#777677] dark:text-slate-400 mt-1 block">
            {isFa ? 'PMS معمولاً پنج روز پیش از پریود شروع می‌شود' : 'PMS usually begins ~5 days before period'}
          </span>
        </div>

        {/* Days to bleeding */}
        <div className="p-3 rounded-[16px] bg-[#FF4D6D]/10 text-start flex flex-col justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-[20px] font-black leading-tight text-[#FF4D6D]">
              {toPeriod === 0 ? (isFa ? 'امروز' : 'Today') : toPersianDigits(toPeriod)}
            </span>
            {toPeriod > 0 && (
              <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
                {isFa ? 'روز' : 'days'}
              </span>
            )}
          </div>
          <span className="text-[10.5px] font-extrabold text-[#0A090A] dark:text-white mt-1 block">
            {isFa ? 'تا پریود' : 'Until period'}
          </span>
          <span className="text-[8.5px] leading-relaxed text-[#777677] dark:text-slate-400 mt-1 block">
            {isFa ? 'بر پایه‌ی میانگین چرخه‌های خودت' : 'Based on your personal cycle averages'}
          </span>
        </div>
      </div>

      {/* 3. Subtitle */}
      <span className="text-[11px] font-bold text-[#0A090A] dark:text-white block mb-2">
        {isFa ? 'تا آن روز، این‌ها را داشته باش' : 'Have these on hand before then'}
      </span>

      {/* 4. Prep Chips Wrap */}
      <div className="flex flex-wrap gap-2">
        {PREP_ITEMS.map((item) => {
          const isDone = !!prepState[item.id]

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTogglePrep(item.id)}
              className="px-2.5 py-2 rounded-[12px] flex items-center gap-1.5 transition-all cursor-pointer border select-none focus:outline-none"
              style={{
                backgroundColor: isDone ? 'rgba(139, 92, 246, 0.12)' : 'var(--surface-2, #F7F7F7)',
                borderColor: isDone ? '#8B5CF6' : 'transparent',
                borderWidth: '1px'
              }}
            >
              <div
                style={{ color: isDone ? '#8B5CF6' : '#777677' }}
                className="shrink-0"
              >
                <Icon name={isDone ? 'checkCircle' : item.icon} size={13} />
              </div>

              <span
                className={`text-[10px] ${
                  isDone ? 'font-extrabold text-[#8B5CF6]' : 'font-medium text-[#0A090A] dark:text-slate-200'
                }`}
              >
                {isFa ? item.labelFa : item.labelEn}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
