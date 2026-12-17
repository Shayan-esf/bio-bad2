import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * 4 Quick Symptoms defined in Flutter `cycle_dataset.dart`:
 * [('physical', 'cramps'), ('physical', 'headache'), ('physical', 'fatigue'), ('mood', 'irritable')]
 */
const QUICK_SYMPTOMS = [
  { groupId: 'physical', optionId: 'cramps', labelFa: 'گرفتگی', labelEn: 'Cramps', icon: 'bolt', accent: '#FF4D6D', softBg: 'rgba(255, 77, 109, 0.10)', border: 'rgba(255, 77, 109, 0.22)' },
  { groupId: 'physical', optionId: 'headache', labelFa: 'سردرد', labelEn: 'Headache', icon: 'activity', accent: '#F59E0B', softBg: 'rgba(245, 158, 11, 0.11)', border: 'rgba(245, 158, 11, 0.24)' },
  { groupId: 'physical', optionId: 'fatigue', labelFa: 'خستگی', labelEn: 'Fatigue', icon: 'moon', accent: '#8B5CF6', softBg: 'rgba(139, 92, 246, 0.11)', border: 'rgba(139, 92, 246, 0.24)' },
  { groupId: 'mood', optionId: 'irritable', labelFa: 'زودرنج', labelEn: 'Irritable', icon: 'frown', accent: '#EC4899', softBg: 'rgba(236, 72, 153, 0.10)', border: 'rgba(236, 72, 153, 0.22)' },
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
      <CardHeader
        title={isFa ? 'امروزت چطور بود؟' : 'How was your day?'}
        icon="note"
        tone="pink"
        showOpen={false}
        className="mb-3!"
        actions={
          <span
            className="text-[10px] font-bold transition-all shrink-0"
            style={{ color: loggedCount === 0 ? '#777677' : color }}
          >
            {loggedCount === 0
              ? (isFa ? 'ثبت نشده' : 'Not logged')
              : (isFa ? `${toPersianDigits(loggedCount)} مورد ثبت شد` : `${loggedCount} logged`)}
          </span>
        }
      />

      {/* 2. Quick Symptoms 4-Column Row */}
      <div className="grid grid-cols-4 gap-2 mb-3.5">
        {QUICK_SYMPTOMS.map((item) => {
          const selected = isSelected(item.groupId, item.optionId)
          const itemAccent = item.accent || color
          return (
            <button
              key={item.optionId}
              type="button"
              onClick={() => handleToggle(item.groupId, item.optionId)}
              aria-pressed={selected}
              className="flex flex-col items-center py-2.5 px-1.5 rounded-[18px] border transition-all duration-200 cursor-pointer active:scale-95 focus:outline-none"
              style={{
                backgroundColor: selected ? item.softBg : 'var(--surface-2, #F8FAFC)',
                borderColor: selected ? item.border : 'rgba(15, 23, 42, 0.05)',
              }}
            >
              {/* Frosted Glass Squircle Icon + Tick Badge */}
              <div className="relative w-[50px] h-[50px] flex items-center justify-center">
                <div
                  className="w-[46px] h-[46px] rounded-[15px] flex items-center justify-center transition-all duration-200"
                  style={
                    selected
                      ? {
                          background: `linear-gradient(145deg, ${itemAccent} 0%, ${itemAccent}DD 100%)`,
                          color: '#FFFFFF',
                          boxShadow: `0 8px 18px -6px ${itemAccent}88, inset 0 1px 0 rgba(255,255,255,0.35)`,
                        }
                      : {
                          background: `linear-gradient(145deg, rgba(255,255,255,0.96) 0%, ${item.softBg} 100%)`,
                          color: itemAccent,
                          border: `1.5px solid ${item.border}`,
                          boxShadow: `0 6px 14px -8px ${itemAccent}66, inset 0 1px 0 rgba(255,255,255,0.95)`,
                        }
                  }
                >
                  <Icon name={item.icon} size={21} />
                </div>

                {/* Tick Badge */}
                <div
                  className={`absolute -end-0.5 -top-0.5 w-[18px] h-[18px] rounded-full bg-white dark:bg-slate-900 shadow-sm border border-black/[0.06] flex items-center justify-center transition-all duration-200 ${
                    selected ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
                  }`}
                  style={{ color: itemAccent }}
                >
                  <Icon name="check" size={11} />
                </div>
              </div>

              {/* Label */}
              <span
                className={`mt-2 text-[11px] truncate max-w-full text-center block transition-colors ${
                  selected
                    ? 'font-extrabold text-[#0A090A] dark:text-white'
                    : 'font-semibold text-[#5E5D60] dark:text-slate-300'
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
