import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * Modes config matching Flutter `CycleMode` from `cycle_data.dart` and `cycle_program_cards.dart`.
 */
const MODES_CONFIG = [
  {
    id: 'track',
    labelFa: 'پایش چرخه',
    labelEn: 'Track Cycle',
    icon: 'calendar',
    color: '#FF7F8F',
    descriptionFa: 'پایش تغییرات فیزیولوژیک روزانه، پیش‌بینی شروع دوره‌ها و تطبیق برنامه‌ی ورزشی و تغذیه با فاز هورمونی.',
    descriptionEn: 'Daily physiological tracking, period predictions, and athletic/nutrition alignment with hormonal phases.'
  },
  {
    id: 'conceive',
    labelFa: 'اقدام به بارداری',
    labelEn: 'Conception',
    icon: 'heart',
    color: '#00B4D8',
    descriptionFa: 'تأیید دمایی تخمک‌گذاری، ثبت روزهای تلاش و پنجره‌ی طلایی ۶ روزه با بیشترین شانس لقاح.',
    descriptionEn: 'Basal temperature ovulation confirmation, attempt tracking, and 6-day peak fertility window.'
  },
  {
    id: 'prevent',
    labelFa: 'پیشگیری',
    labelEn: 'Prevention',
    icon: 'shield',
    color: '#8B5CF6',
    descriptionFa: 'پایش هوشمند روزهای پرخطر باروری، بررسی روش انتخابی پیشگیری و ثبت یادآورهای مصرف.',
    descriptionEn: 'High-risk fertility window alerts, contraception tracking, and intake reminder status.'
  },
  {
    id: 'pregnant',
    labelFa: 'بارداری',
    labelEn: 'Pregnancy',
    icon: 'activity',
    color: '#10B981',
    descriptionFa: 'تغییر کامل صفحه به پایشگر رشد هفته‌به‌هفته‌ی جنین، سن بارداری و دوزهای ضروری پریناتال.',
    descriptionEn: 'Full screen adaptation for week-by-week prenatal growth, maternal telemetry, and trimester milestones.'
  }
]

/**
 * CycleModeSelectorCard («این صفحه را برای چه می‌خواهی؟»)
 * 1:1 port of Flutter `CycleModeCard` from `cycle_program_cards.dart`.
 */
export default function CycleModeSelectorCard({
  mode = 'track',
  onModeChange = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const activeMode = MODES_CONFIG.find((m) => m.id === mode) || MODES_CONFIG[0]

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'این صفحه را برای چه می‌خواهی؟' : 'What is this page for?'}
        </h4>
        <div style={{ color: activeMode.color }}>
          <Icon name={activeMode.icon} size={17} />
        </div>
      </div>

      <p className="text-[9.5px] text-[#777677] dark:text-slate-400 m-0 mb-3 font-normal">
        {isFa ? 'همان دما، برای هر هدف معنی دیگری دارد.' : 'The same vitals carry a different meaning for each goal.'}
      </p>

      {/* 2. Chips row matching Flutter _ModeChip */}
      <div className="flex items-center gap-2 flex-wrap mb-3">
        {MODES_CONFIG.map((m) => {
          const isSelected = mode === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onModeChange(m.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-[13px] border transition-all cursor-pointer text-[10px] active:scale-95 shadow-2xs"
              style={{
                backgroundColor: isSelected ? `${m.color}1F` : 'var(--surface-2, #F7F7F7)',
                borderColor: isSelected ? m.color : 'transparent',
                color: isSelected ? m.color : '#777677',
                fontWeight: isSelected ? 800 : 500
              }}
            >
              <Icon name={m.icon} size={13} style={{ color: isSelected ? m.color : '#777677' }} />
              <span>{isFa ? m.labelFa : m.labelEn}</span>
            </button>
          )
        })}
      </div>

      {/* 3. Description container matching Flutter bottom box */}
      <div
        className="rounded-[16px] p-3 border transition-colors"
        style={{
          backgroundColor: `${activeMode.color}14`,
          borderColor: `${activeMode.color}26`
        }}
      >
        <p className="text-[11px] leading-[1.8] text-[#0A090A] dark:text-slate-200 m-0 font-normal">
          {isFa ? activeMode.descriptionFa : activeMode.descriptionEn}
        </p>
      </div>
    </div>
  )
}
