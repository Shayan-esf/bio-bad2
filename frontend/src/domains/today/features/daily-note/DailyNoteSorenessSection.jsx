import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { SORENESS_REGIONS } from '../../../../lib/workout/day-notes.js'

const SEVERITY_LEVELS = [
  { id: 'mild', label: 'خفیف', enLabel: 'Mild' },
  { id: 'moderate', label: 'متوسط', enLabel: 'Moderate' },
  { id: 'severe', label: 'شدید', enLabel: 'Severe' },
]

export default function DailyNoteSorenessSection({
  soreness = [],
  sorenessLevel = 'mild',
  onToggleSoreness,
  onSelectSeverity,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const hasActiveSoreness = soreness.length > 0 && !soreness.includes('none')

  return (
    <section className="card p-4 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs flex flex-col gap-3.5 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="warning" tone="pink" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? '۳. کوفتگی عضلانی و وضعیت مفاصل' : t('3. Muscle & Joint Soreness')}
            </h3>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {isFa ? 'پایش نقاط حساس جهت تنظیم هوشمند ریکاوری' : t('Track sore areas to adapt recovery')}
            </p>
          </div>
        </div>

        {/* Severity Selector */}
        {hasActiveSoreness && (
          <div className="flex items-center gap-1.5 bg-[var(--surface-2)]/80 p-1 rounded-xl border border-black/5 dark:border-white/5">
            <span className="text-[11px] font-bold text-[var(--label-3)] px-1">
              {isFa ? 'شدت:' : 'Level:'}
            </span>
            <div className="flex items-center gap-1">
              {SEVERITY_LEVELS.map(lvl => {
                const isLvl = sorenessLevel === lvl.id
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onSelectSeverity(lvl.id)}
                    className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold border transition-all cursor-pointer ${
                      isLvl
                        ? 'bg-rose-500 text-white border-rose-500 shadow-2xs font-black'
                        : 'bg-[var(--surface)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? lvl.label : lvl.enLabel}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Body Regions Chips */}
      <div className="flex flex-wrap gap-1.5 pt-1">
        {SORENESS_REGIONS.map(r => {
          const isSelected = soreness.includes(r.id)
          const isNone = r.id === 'none'

          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onToggleSoreness(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 select-none ${
                isSelected
                  ? isNone
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-black'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 font-black'
                  : 'bg-[var(--surface-2)]/70 hover:bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border-black/5 dark:border-white/5'
              }`}
            >
              <span>{isFa ? r.label : r.enLabel}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
