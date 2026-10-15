import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { ENERGY_LEVELS } from '../../../../lib/workout/day-notes.js'

const ENERGY_TONE_STYLES = {
  emerald: {
    active: 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/25',
    pill: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  },
  mint: {
    active: 'bg-teal-500 text-white border-teal-500 shadow-sm shadow-teal-500/25',
    pill: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30',
  },
  blue: {
    active: 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/25',
    pill: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
  },
  peach: {
    active: 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/25',
    pill: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  },
  pink: {
    active: 'bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-500/25',
    pill: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  },
}

export default function DailyNoteEnergySection({ energy, onSelectEnergy }) {
  const isFa = baseLang(getLang()) === 'fa'
  const selectedObj = energy ? ENERGY_LEVELS.find(e => e.val === energy) : null

  return (
    <section className="card p-4 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs flex flex-col gap-3.5 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="bolt" tone="amber" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? '۱. سطح انرژی و نشاط بدنی' : t('1. Energy & Vitality')}
            </h3>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {isFa ? 'ارزیابی آمادگی سیستم عصبی و توان بدنی' : t('CNS readiness & daily vitality')}
            </p>
          </div>
        </div>

        {selectedObj && (
          <span
            className={`px-2.5 py-1 rounded-xl text-xs font-black border transition-all ${
              ENERGY_TONE_STYLES[selectedObj.tone]?.pill || 'bg-purple-500/15 text-purple-600'
            }`}
          >
            {isFa ? selectedObj.label : selectedObj.enLabel}
          </span>
        )}
      </div>

      {/* 1 to 5 Energy Selector */}
      <div className="grid grid-cols-5 gap-2 pt-1">
        {ENERGY_LEVELS.map(item => {
          const isSelected = energy === item.val
          const style = ENERGY_TONE_STYLES[item.tone] || ENERGY_TONE_STYLES.blue

          return (
            <button
              key={item.val}
              type="button"
              onClick={() => onSelectEnergy(item.val)}
              className={`py-3 px-1.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 select-none ${
                isSelected
                  ? style.active
                  : 'bg-[var(--surface-2)]/70 hover:bg-[var(--surface-2)] text-[var(--label)] border-black/5 dark:border-white/5'
              }`}
              title={isFa ? item.label : item.enLabel}
            >
              <Icon
                name={item.icon}
                style={{ fontSize: 16 }}
                className={isSelected ? 'text-white' : 'text-[var(--label-2)]'}
              />
              <span
                className={`text-sm font-black tabular-nums leading-none ${
                  isSelected ? 'text-white' : 'text-[var(--label)]'
                }`}
              >
                {isFa ? toPersianDigits(item.val) : item.val}
              </span>
              <span
                className={`text-[10px] font-bold truncate max-w-full px-1 ${
                  isSelected ? 'text-white/90' : 'text-[var(--label-3)]'
                }`}
              >
                {isFa ? item.key === 'peak' ? 'عالی' : item.key === 'high' ? 'زیاد' : item.key === 'normal' ? 'متوسط' : item.key === 'tired' ? 'خسته' : 'فرسوده' : item.enLabel}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
