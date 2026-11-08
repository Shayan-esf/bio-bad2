import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/* The banner every bank page opens with: identity, counts, and the search box. Lifted verbatim
 * from CoachProgramBankSection so the four pages look like one product without new CSS. */
export default function BankPageHeader({
  icon,
  title,
  badge,
  caption,
  kpis = [],
  actions = null,
  searchQuery = '',
  onSearch,
  searchPlaceholder = 'جستجو...',
}) {
  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xl shadow-lg shadow-indigo-500/25">
            <Icon name={icon} size={24} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-[var(--label)] m-0 flex items-center gap-2">
              <span>{title}</span>
              {badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                  {badge}
                </span>
              )}
            </h2>
            <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">{caption}</p>
          </div>
        </div>

        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>

      {kpis.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {kpis.map(kpi => (
            <div
              key={kpi.label}
              className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] flex items-center gap-2.5"
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${kpi.tile}`}>
                <Icon name={kpi.icon} size={16} />
              </div>
              <div>
                <div className="text-[11px] text-[var(--label-3)] font-bold">{kpi.label}</div>
                <div className="text-sm font-black text-[var(--label)]">
                  {toPersianDigits(kpi.value)}
                  {kpi.suffix ? ` ${kpi.suffix}` : ''}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 border-t border-[var(--sep)] flex justify-end">
        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearch?.(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full ps-8 pe-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <Icon
            name="magnifier"
            size={14}
            className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] pointer-events-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearch?.('')}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
