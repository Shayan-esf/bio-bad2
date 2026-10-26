import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { WORKOUT_QUALITY_OPTIONS } from '../../../../lib/workout/day-notes.js'

const QUALITY_TONES = {
  emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
  indigo: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
  peach: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  pink: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  purple: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
  slate: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
}

export default function DailyNoteQualitySection({ quality, onSelectQuality }) {
  const isFa = baseLang(getLang()) === 'fa'
  const selectedObj = quality ? WORKOUT_QUALITY_OPTIONS.find(q => q.id === quality) : null

  return (
    <section className="card p-4 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs flex flex-col gap-3.5 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="dumbbell" tone="blue" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? '۲. کیفیت تمرین و بازخورد جلسه' : t('2. Workout Quality')}
            </h3>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {isFa ? 'میزان تمرکز، توان زیر وزنه یا استراحت' : t('Focus, bar speed and exertion feel')}
            </p>
          </div>
        </div>

        {selectedObj && (
          <span
            className={`px-2.5 py-1 rounded-xl text-xs font-black border transition-all ${
              QUALITY_TONES[selectedObj.tone] || 'bg-blue-500/15 text-blue-600'
            }`}
          >
            {isFa ? selectedObj.label : selectedObj.enLabel}
          </span>
        )}
      </div>

      {/* Quality Options Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
        {WORKOUT_QUALITY_OPTIONS.map(q => {
          const isSelected = quality === q.id
          const toneClass = QUALITY_TONES[q.tone] || 'bg-blue-500/15 text-blue-600 border-blue-500/30'

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectQuality(q.id)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 active:scale-95 select-none text-start ${
                isSelected
                  ? `${toneClass} font-black shadow-xs`
                  : 'bg-[var(--surface-2)]/70 hover:bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border-black/5 dark:border-white/5'
              }`}
            >
              <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                isSelected ? 'bg-white/20 dark:bg-black/20' : 'bg-[var(--surface)] text-[var(--label-3)]'
              }`}>
                <Icon name={q.icon} style={{ fontSize: 13 }} />
              </span>
              <span className="truncate">{isFa ? q.label : q.enLabel}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
