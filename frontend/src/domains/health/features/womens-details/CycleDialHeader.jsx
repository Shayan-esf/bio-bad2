import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * CycleDialHeader
 * Top navigation header for Cycle Dial with prev/next day step controls
 */
export default function CycleDialHeader({
  selectedDay = 14,
  cycleLength = 28,
  onSelectDay = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="flex items-center justify-between gap-2 mb-2 px-1">
      <button
        type="button"
        onClick={() => onSelectDay(Math.max(1, selectedDay - 1))}
        className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 active:scale-95 transition-transform"
        title={isFa ? 'روز قبل' : 'Previous day'}
      >
        <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={16} />
      </button>

      <div className="text-center">
        <h3 className="text-[14px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'چرخه فیزیولوژیک من' : 'My Physiological Cycle'}
        </h3>
        <span className="text-[10px] text-[#777677] dark:text-slate-400 font-medium">
          {isFa ? `دوره ${toPersianDigits(cycleLength)} روزه` : `${cycleLength}-Day Cycle`}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onSelectDay(Math.min(cycleLength, selectedDay + 1))}
        className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 active:scale-95 transition-transform"
        title={isFa ? 'روز بعد' : 'Next day'}
      >
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} />
      </button>
    </div>
  )
}
