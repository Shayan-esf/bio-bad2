import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { CONTEXT_TAGS } from '../../../../lib/workout/day-notes.js'

export default function DailyNoteContextSection({ contextTags = [], onToggleContext }) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <section className="card p-4 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs flex flex-col gap-3.5 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="sparkles" tone="mint" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? '۴. شرایط ریکاوری و سبک زندگی' : t('4. Recovery & Lifestyle')}
            </h3>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {isFa ? 'خواب، تغذیه، استرس یا مکمل‌های مصرفی' : t('Sleep, nutrition, stress or caffeine factors')}
            </p>
          </div>
        </div>

        {contextTags.length > 0 && (
          <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
            {contextTags.length} {isFa ? 'مورد' : 'tags'}
          </span>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 pt-1">
        {CONTEXT_TAGS.map(c => {
          const isSelected = contextTags.includes(c.id)
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onToggleContext(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 active:scale-95 select-none ${
                isSelected
                  ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30 font-black shadow-2xs'
                  : 'bg-[var(--surface-2)]/70 hover:bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border-black/5 dark:border-white/5'
              }`}
            >
              <Icon name={c.icon} style={{ fontSize: 13 }} className={isSelected ? 'text-teal-500' : 'text-[var(--label-3)]'} />
              <span>{isFa ? c.label : c.enLabel}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
