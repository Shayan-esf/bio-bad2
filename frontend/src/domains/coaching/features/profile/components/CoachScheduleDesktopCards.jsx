import Icon from '@shared/ui/Icon.jsx'
import { publicMediaUrl } from '@shared/api/public-media-url.js'

/**
 * Helper to render class cards inside a desktop cell
 */
export function renderDesktopSlotCards({
  cellKey,
  scheduleByCell,
  filterType,
  onCardClick,
  onAddSlot,
  onAddClassSlot,
}) {
  const cards = scheduleByCell[cellKey] || []
  const filtered = cards.filter(c => {
    if (filterType === 'all') return true
    if (filterType === 'adhoc') return c.isAdhoc
    return c.type === filterType
  })

  if (cards.length === 0) {
    return (
      <div
        onClick={() => {
          if (onAddSlot) onAddSlot()
          else if (onAddClassSlot) onAddClassSlot()
        }}
        className="w-full h-9 rounded-xl border border-dashed border-slate-300 dark:border-stone-800/60 hover:border-amber-500/50 hover:bg-amber-500/5 transition-all flex items-center justify-center cursor-pointer group"
        title="افزودن کلاس یا سانس خارج از برنامه"
      >
        <span className="text-[10px] text-slate-400 group-hover:text-amber-600 dark:text-stone-500 dark:group-hover:text-amber-400 font-bold flex items-center gap-1 transition-colors">
          <Icon name="plus" size={10} />
          <span>آزاد</span>
        </span>
      </div>
    )
  }

  return filtered.map(card => {
    const isAdhoc = card.isAdhoc
    return (
      <div
        key={card.id}
        onClick={() => onCardClick(card)}
        className={`w-full active:scale-[0.98] rounded-xl px-2.5 py-1.5 transition-all cursor-pointer flex items-center justify-between gap-2 shadow-2xs group border ${
          isAdhoc
            ? 'bg-violet-50/70 hover:bg-violet-100/70 dark:bg-violet-950/25 dark:hover:bg-violet-950/40 border-violet-300 dark:border-violet-700/60 hover:border-violet-500'
            : 'bg-white hover:bg-slate-50 dark:bg-[#151619] dark:hover:bg-[#1d1f24] border-slate-200 dark:border-stone-800/90 hover:border-amber-500/50'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {card.coachAvatar ? (
            <img
              src={publicMediaUrl(card.coachAvatar)}
              alt={card.coachName}
              className="w-6 h-6 rounded-full object-cover border border-amber-500/30 shrink-0"
            />
          ) : (
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                isAdhoc
                  ? 'bg-violet-500/20 text-violet-700 dark:text-violet-300'
                  : 'bg-slate-100 dark:bg-stone-800 text-slate-600 dark:text-stone-300'
              }`}
            >
              <Icon name={isAdhoc ? 'sparkles' : 'person'} size={12} />
            </div>
          )}
          <div className="text-start min-w-0">
            <div
              className={`text-[11px] font-black truncate transition-colors ${
                isAdhoc
                  ? 'text-violet-900 dark:text-violet-200 group-hover:text-violet-700 dark:group-hover:text-white'
                  : 'text-slate-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400'
              }`}
            >
              {card.title}
            </div>
            <div
              className={`text-[9px] font-bold truncate ${
                isAdhoc
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-amber-600 dark:text-amber-400/90'
              }`}
            >
              {card.typeLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
              isAdhoc
                ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                : 'bg-slate-100 dark:bg-stone-800/90 text-slate-700 dark:text-stone-300 border border-slate-200 dark:border-stone-700/60'
            }`}
          >
            {card.box}
          </span>
          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-stone-800/80 group-hover:bg-amber-500/20 text-slate-400 group-hover:text-amber-600 dark:text-stone-400 dark:group-hover:text-amber-400 flex items-center justify-center transition-colors">
            <Icon name="arrowLeft" size={10} />
          </span>
        </div>
      </div>
    )
  })
}
