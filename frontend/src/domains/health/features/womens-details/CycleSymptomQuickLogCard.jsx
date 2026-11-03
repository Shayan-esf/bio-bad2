import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * 4 Quick Symptoms defined in Flutter `cycle_dataset.dart`:
 * [('physical', 'cramps'), ('physical', 'headache'), ('physical', 'fatigue'), ('mood', 'irritable')]
 */
const QUICK_SYMPTOMS = [
  { groupId: 'physical', optionId: 'cramps', labelFa: 'گرفتگی', labelEn: 'Cramps', icon: 'bolt' },
  { groupId: 'physical', optionId: 'headache', labelFa: 'سردرد', labelEn: 'Headache', icon: 'sparkles' },
  { groupId: 'physical', optionId: 'fatigue', labelFa: 'خستگی', labelEn: 'Fatigue', icon: 'batteryCharging' },
  { groupId: 'mood', optionId: 'irritable', labelFa: 'زودرنج', labelEn: 'Irritable', icon: 'frown' },
]

/**
 * CycleSymptomQuickLogCard («امروزت چطور بود؟»)
 * 1:1 port of Flutter `CycleQuickLogCard` from `cycle_quick_log.dart`.
 * Fast self-report with 4 instant chips featuring animated blooming halo,
 * 46px circular touch surface, tick badge, and full-form dialog trigger.
 */
export default function CycleSymptomQuickLogCard({
  phase = 'period',
  selectedSymptoms = [],
  onToggleSymptom = () => {},
  onOpenFullLog = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseConfig = typeof phase === 'string' ? (CYCLE_PHASES[phase] || CYCLE_PHASES.period) : (phase || CYCLE_PHASES.period)
  const color = phaseConfig.color || '#FF4D6D'

  const isSelected = (groupId, optionId) => {
    return selectedSymptoms.includes(optionId) || selectedSymptoms.includes(`${groupId}:${optionId}`)
  }

  const handleToggle = (groupId, optionId) => {
    onToggleSymptom(optionId)
  }

  const loggedCount = selectedSymptoms.length

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header Row */}
      <div className="flex items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div
            className="w-[34px] h-[34px] rounded-xl flex items-center justify-center shrink-0 transition-colors"
            style={{ backgroundColor: `${color}1F`, color }}
          >
            <Icon name="editNote" size={18} />
          </div>

          <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0 truncate">
            {isFa ? 'امروزت چطور بود؟' : 'How was your day?'}
          </h4>
        </div>

        <span
          className="text-[9.5px] font-bold transition-all shrink-0"
          style={{ color: loggedCount === 0 ? '#777677' : color }}
        >
          {loggedCount === 0
            ? (isFa ? 'ثبت نشده' : 'Not logged')
            : (isFa ? `${toPersianDigits(loggedCount)} مورد ثبت شد` : `${loggedCount} logged`)}
        </span>
      </div>

      {/* 2. Quick Symptoms 4-Column Row */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {QUICK_SYMPTOMS.map((item) => {
          const selected = isSelected(item.groupId, item.optionId)
          return (
            <button
              key={item.optionId}
              type="button"
              onClick={() => handleToggle(item.groupId, item.optionId)}
              className="flex flex-col items-center group cursor-pointer transition-transform active:scale-95 focus:outline-none"
            >
              {/* Stack: blooming halo + 46px inner circle + tick badge */}
              <div className="relative w-[58px] h-[58px] flex items-center justify-center">
                {/* Outer Blooming Ring */}
                <div
                  className="absolute rounded-full transition-all duration-250 ease-out pointer-events-none"
                  style={{
                    width: selected ? 58 : 46,
                    height: selected ? 58 : 46,
                    backgroundColor: selected ? `${color}28` : 'transparent',
                  }}
                />

                {/* Main Circle */}
                <div
                  className="relative w-[46px] h-[46px] rounded-full flex items-center justify-center transition-all duration-200 shadow-2xs"
                  style={{
                    backgroundColor: selected ? color : 'var(--surface-2, #F7F7F7)',
                    color: selected ? '#FFFFFF' : color,
                  }}
                >
                  <Icon name={item.icon} size={20} />
                </div>

                {/* Tick Badge */}
                <div
                  className={`absolute end-1 top-1 w-[17px] h-[17px] rounded-full bg-white dark:bg-slate-900 shadow-xs flex items-center justify-center transition-all duration-200 ${
                    selected ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
                  }`}
                  style={{ color }}
                >
                  <Icon name="check" size={11} />
                </div>
              </div>

              {/* Label */}
              <span
                className={`mt-1.5 text-[9.5px] truncate max-w-full text-center block transition-colors ${
                  selected
                    ? 'font-extrabold text-[#0A090A] dark:text-white'
                    : 'font-medium text-[#777677] dark:text-slate-400'
                }`}
              >
                {isFa ? item.labelFa : item.labelEn}
              </span>
            </button>
          )
        })}
      </div>

      {/* 3. Full Report Outlined Button */}
      <button
        type="button"
        onClick={onOpenFullLog}
        className="w-full h-[42px] rounded-[14px] border border-[#E8E8E8] dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40 text-[#0A090A] dark:text-slate-100 flex items-center justify-center gap-2 text-[11.5px] font-extrabold transition-all cursor-pointer active:scale-[0.99]"
      >
        <Icon name="tune" size={15} className="text-[#777677] dark:text-slate-400" />
        <span>{isFa ? 'ثبت کامل — درد، خلق، خواب، دارو' : 'Full log — pain, mood, sleep, meds'}</span>
      </button>
    </div>
  )
}
