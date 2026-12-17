import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

const PREGNANCY_VITALS_DATA = [
  {
    id: 'restingHr',
    label: 'ضربان استراحت',
    labelEn: 'Resting HR',
    value: '۷۴',
    valueEn: '74',
    unit: 'ضربه در دقیقه',
    unitEn: 'bpm',
    shift: '+۱۰ نسبت به پیش از بارداری',
    shiftEn: '+10 vs pre-pregnancy baseline',
    color: '#FF4B50',
    icon: 'heart'
  },
  {
    id: 'hrv',
    label: 'HRV',
    labelEn: 'HRV',
    value: '۴۱',
    valueEn: '41',
    unit: 'میلی‌ثانیه',
    unitEn: 'ms',
    shift: '−۱۴ نسبت به پیش از بارداری',
    shiftEn: '−14 vs pre-pregnancy baseline',
    color: '#8B5CF6',
    icon: 'monitorHeart'
  },
  {
    id: 'skinTemp',
    label: 'دمای پوست',
    labelEn: 'Skin Temperature',
    value: '+۰٫۳۱',
    valueEn: '+0.31',
    unit: 'درجه نسبت به پایه',
    unitEn: '°C vs baseline',
    shift: 'از هفته‌ی ششم بالا مانده',
    shiftEn: 'Elevated since week 6',
    color: '#FF4D6D',
    icon: 'thermometer'
  },
  {
    id: 'sleepHours',
    label: 'خواب شبانه',
    labelEn: 'Nightly Sleep',
    value: '۶٫۴',
    valueEn: '6.4',
    unit: 'ساعت',
    unitEn: 'hours',
    shift: '−۵۰ دقیقه در دو هفته‌ی اخیر',
    shiftEn: '−50 min over last two weeks',
    color: '#8B5CF6',
    icon: 'bedtime'
  }
]

const PREGNANCY_SUSPENSIONS = [
  { icon: 'speed', textFa: 'اهداف تمرینی و سقف فشار روزانه خاموش شده', textEn: 'Daily strain & workout goals disabled' },
  { icon: 'bellOff', textFa: 'هشدار افت ریکاوری غیرفعال است', textEn: 'Recovery drop alerts turned off' },
  { icon: 'autorenew', textFa: 'خط پایه هر هفته دوباره محاسبه می‌شود', textEn: 'Physiological baseline recalculates weekly' },
  { icon: 'calendar', textFa: 'پیش‌بینی پریود و باروری متوقف شده', textEn: 'Menstrual & fertile forecasts paused' }
]

/**
 * PregnancyTrackerCard («دوران بارداری»)
 * 1:1 port of Flutter `PregnancyCard` from `cycle_program_cards.dart`.
 * Tri-trimester segmented progression bar, pregnancy-rebased maternal vitals,
 * physiological adaptation clinical notice, and explicit suspension list.
 */
export default function PregnancyTrackerCard({
  week = 22,
  day = 4
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const trimester = week <= 13 ? 1 : week <= 27 ? 2 : 3
  const progress = (week + day / 7) / 40
  const weeksToTerm = Math.max(0, 40 - week)

  const trimesterBounds = [
    { num: 1, weeks: 13, start: 0, end: 13 / 40 },
    { num: 2, weeks: 14, start: 13 / 40, end: 27 / 40 },
    { num: 3, weeks: 13, start: 27 / 40, end: 1 }
  ]

  return (
    <div className="rounded-[24px] bg-gradient-to-bl from-white to-[#FFF5F7] dark:from-slate-900 dark:to-rose-950/20 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'دوران بارداری' : 'Pregnancy Mode'}
        icon="heart"
        tone="pink"
        showOpen={false}
        className="mb-3!"
        actions={
          <div className="px-2.5 py-1 rounded-full bg-[#FF4D6D]/12 text-[#FF4D6D] text-[9.5px] font-extrabold">
            {isFa
              ? `سه‌ماهه‌ی ${toPersianDigits(trimester)}`
              : `Trimester ${trimester}`}
          </div>
        }
      />

      {/* 2. Hero Week, Day & Weeks Left */}
      <div className="flex items-end justify-between gap-2 mb-2.5">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-[24px] font-black leading-none text-[#0A090A] dark:text-white tracking-tight">
            {isFa ? `هفته‌ی ${toPersianDigits(week)}` : `Week ${week}`}
          </span>
          <span className="text-[11px] font-bold text-[#777677] dark:text-slate-400">
            {isFa ? `و ${toPersianDigits(day)} روز` : `& ${day} days`}
          </span>
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400 ms-1">
            {isFa ? '(اندازه‌ی یک بادمجان)' : '(Size of an eggplant)'}
          </span>
        </div>

        <span className="text-[9.5px] font-bold text-[#FF4D6D] pb-0.5 shrink-0">
          {isFa
            ? `${toPersianDigits(weeksToTerm)} هفته مانده`
            : `${weeksToTerm} weeks to term`}
        </span>
      </div>

      {/* 3. Tri-Trimester Segmented Progress Bar */}
      <div className="grid grid-cols-3 gap-1.5 mb-3.5">
        {trimesterBounds.map((b) => {
          const fill = Math.max(0, Math.min(1, (progress - b.start) / (b.end - b.start)))
          const isActive = fill > 0 && fill < 1
          const isDone = fill >= 1

          return (
            <div key={b.num} className="flex flex-col items-center gap-1">
              <div className="w-full h-[7px] rounded-full bg-[var(--track,#ECECEE)] dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${fill * 100}%`,
                    backgroundColor: isActive ? '#FF4D6D' : isDone ? 'rgba(255, 77, 109, 0.45)' : 'transparent'
                  }}
                />
              </div>

              <span
                className={`text-[8px] ${
                  isActive
                    ? 'font-extrabold text-[#FF4D6D]'
                    : 'font-medium text-[#777677] dark:text-slate-400'
                }`}
              >
                {isFa ? `سه‌ماهه ${toPersianDigits(b.num)}` : `Tri ${b.num}`}
              </span>
            </div>
          )
        })}
      </div>

      {/* 4. Re-based Vitals Section */}
      <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400 block mb-2">
        {isFa ? 'علائم حیاتی، نسبت به خط پایه‌ی تازه' : 'Vitals relative to pregnancy baseline'}
      </span>

      <div className="space-y-1.5 mb-3">
        {PREGNANCY_VITALS_DATA.map((vital) => (
          <div
            key={vital.id}
            className="p-2.5 rounded-[14px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 flex items-center gap-2.5"
          >
            {/* 26x26 Circle Icon */}
            <div
              className="w-[26px] h-[26px] rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${vital.color}24`,
                color: vital.color
              }}
            >
              <Icon name={vital.icon} size={13} />
            </div>

            {/* Label and Shift Explanation */}
            <div className="flex-1 min-w-0">
              <span className="text-[10.5px] font-bold text-[#0A090A] dark:text-white block truncate">
                {isFa ? vital.label : vital.labelEn}
              </span>
              <span className="text-[9px] text-[#777677] dark:text-slate-400 block truncate">
                {isFa ? vital.shift : vital.shiftEn}
              </span>
            </div>

            {/* Value & Unit */}
            <div className="text-end shrink-0">
              <div className="flex items-baseline gap-1 justify-end">
                <span className="text-[13px] font-black text-[#0A090A] dark:text-white">
                  {isFa ? vital.value : vital.valueEn}
                </span>
                <span className="text-[8px] text-[#777677] dark:text-slate-400">
                  {isFa ? vital.unit : vital.unitEn}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 5. Physiological Guidance Callout */}
      <div className="p-3 rounded-[16px] bg-[#FF4D6D]/7 flex items-start gap-2 mb-3">
        <div className="text-[#FF4D6D] shrink-0 mt-0.5">
          <Icon name="heart" size={14} />
        </div>
        <p className="text-[10px] leading-[1.9] text-[#0A090A] dark:text-slate-200 m-0">
          {isFa
            ? 'ضربان استراحتت از ابتدای بارداری حدود ۱۰ ضربه بالا رفته و HRV پایین‌تر آمده. هر دو، مسیر طبیعی بارداری‌اند و ربطی به کیفیت ریکاوری‌ات ندارند.'
            : 'Resting HR has risen ~10 bpm and HRV has lowered since conception. Both are natural physiological adaptations.'}
        </p>
      </div>

      {/* 6. What has been switched off */}
      <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400 block mb-1.5">
        {isFa ? 'در این حالت خاموش است' : 'Disabled in pregnancy mode'}
      </span>

      <div className="flex flex-wrap gap-1.5 mb-2.5">
        {PREGNANCY_SUSPENSIONS.map((susp, idx) => (
          <div
            key={idx}
            className="px-2.5 py-1.5 rounded-[11px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 flex items-center gap-1.5"
          >
            <div className="text-[#777677] dark:text-slate-400 shrink-0">
              <Icon name={susp.icon} size={12} />
            </div>
            <span className="text-[9px] text-[#777677] dark:text-slate-400 font-medium">
              {isFa ? susp.textFa : susp.textEn}
            </span>
          </div>
        ))}
      </div>

      {/* 7. Focus Footer */}
      <div className="flex items-center gap-1.5 text-[9.5px] text-[#777677] dark:text-slate-400">
        <Icon name="visibility" size={13} />
        <span>
          {isFa
            ? 'در عوض، تمرکز روی پایداری علائم حیاتی و کیفیت خواب است.'
            : 'Focus shifted to vital stability and sleep restoration.'}
        </span>
      </div>
    </div>
  )
}
