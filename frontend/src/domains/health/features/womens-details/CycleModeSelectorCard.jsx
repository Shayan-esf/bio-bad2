import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

/**
 * Modes config matching Delband `CycleModeView` in `cycle_dataset.dart` & `CycleModeCard` in `cycle_program_cards.dart`.
 */
const MODES_CONFIG = [
  {
    id: 'track',
    labelFa: 'ردیابی',
    labelEn: 'Track',
    icon: 'calendar',
    color: '#8B5CF6',
    blurbFa: 'پیش‌بینی پریود و علائم، بدون توصیه‌ی باروری.',
    blurbEn: 'Period and symptom predictions without fertility guidance.'
  },
  {
    id: 'conceive',
    labelFa: 'بارداری‌خواهی',
    labelEn: 'Conceive',
    icon: 'heart',
    color: '#00B4D8',
    blurbFa: 'پنجره‌ی باروری و بهترین روزها، بر پایه‌ی دما و علائم.',
    blurbEn: 'Fertile window and peak days based on temperature and symptoms.'
  },
  {
    id: 'prevent',
    labelFa: 'پیشگیری',
    labelEn: 'Prevent',
    icon: 'shield',
    color: '#10B981',
    blurbFa: 'روزهای کم‌خطر و پرخطر، با روش دمایی — همراه با روش دوم.',
    blurbEn: 'Lower- and higher-risk days using the temperature method alongside a second method.'
  },
  {
    id: 'pregnant',
    labelFa: 'باردارم',
    labelEn: 'Pregnant',
    icon: 'activity',
    color: '#FF4D6D',
    blurbFa: 'خط پایه‌ی تازه، اهداف تمرینی خاموش، تمرکز بر علائم حیاتی.',
    blurbEn: 'Fresh baseline, training ceilings paused, focused on vital signs.'
  }
]

/**
 * CycleModeSelectorCard («این صفحه را برای چه می‌خواهی؟»)
 * 1:1 port of Delband `CycleModeCard` from `cycle_program_cards.dart`.
 */
export default function CycleModeSelectorCard({
  mode = 'track',
  availableModes = null,
  onModeChange = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const visibleModes = availableModes
    ? MODES_CONFIG.filter((m) => availableModes.includes(m.id))
    : MODES_CONFIG
  const activeMode = MODES_CONFIG.find((m) => m.id === mode) || MODES_CONFIG[0]

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'این صفحه را برای چه می‌خواهی؟' : 'What is this page for?'}
        icon={activeMode.icon}
        tone={activeMode.id === 'conceive' ? 'cyan' : activeMode.id === 'prevent' ? 'mint' : activeMode.id === 'pregnant' ? 'pink' : 'purple'}
        showOpen={false}
        className="mb-1.5!"
      />

      <p className="text-[9.5px] text-[#777677] dark:text-slate-400 m-0 mb-3 font-normal">
        {isFa ? 'همان دما، برای هر هدف معنی دیگری دارد.' : 'The same temperature carries a different meaning for each goal.'}
      </p>

      {/* 2. Chips row matching Delband _ModeChip */}
      <div className="flex items-center gap-[7px] flex-wrap mb-3">
        {visibleModes.map((m) => {
          const isSelected = mode === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onModeChange(m.id)}
              className={`flex items-center gap-1.5 px-[11px] py-2 rounded-[13px] border transition-all cursor-pointer text-[10px] active:scale-95 ${
                isSelected ? '' : 'bg-[#F7F7F7] dark:bg-slate-800/80 border-transparent text-[#777677] dark:text-slate-400'
              }`}
              style={
                isSelected
                  ? {
                      backgroundColor: `${m.color}1F`,
                      borderColor: m.color,
                      color: m.color,
                      fontWeight: 800
                    }
                  : { fontWeight: 500 }
              }
            >
              <Icon name={m.icon} size={13} style={{ color: isSelected ? m.color : undefined }} />
              <span>{isFa ? m.labelFa : m.labelEn}</span>
            </button>
          )
        })}
      </div>

      {/* 3. Blurb container matching Delband bottom box */}
      <div
        className="rounded-[14px] p-[11px] transition-colors"
        style={{
          backgroundColor: `${activeMode.color}12`
        }}
      >
        <p
          className="text-[10px] leading-[1.8] m-0 font-medium"
          style={{ color: activeMode.color }}
        >
          {isFa ? activeMode.blurbFa : activeMode.blurbEn}
        </p>
      </div>
    </div>
  )
}
