import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const fa = toPersianDigits

/* The banner every bank page opens with: identity, counts, actions, and the search rail.
 * Phone-first: identity and actions stack, the KPI cards scroll sideways instead of squeezing
 * into a grid, and the search stays pinned under the coach top bar while the list scrolls. */
export default function BankPageHeader({
  icon,
  title,
  badge,
  caption,
  accent,
  kpis = [],
  actions = null,
  searchQuery = '',
  onSearch,
  searchPlaceholder = 'جستجو...',
  resultCount = null,
  showSearch = true,
  sortOptions = null,
  sortBy = 'default',
  onSort,
}) {
  return (
    <div className="space-y-3">
      <section className="bank-rise relative overflow-hidden rounded-[26px] border border-[var(--sep)] bg-[var(--surface)] shadow-sm">
        <span
          aria-hidden="true"
          className={`bank-aurora pointer-events-none absolute -top-24 start-0 h-52 w-[70%] rounded-full bg-gradient-to-br ${accent.hero} opacity-20 blur-3xl`}
        />
        <span
          aria-hidden="true"
          className={`bank-aurora pointer-events-none absolute -bottom-20 end-0 h-40 w-[45%] rounded-full bg-gradient-to-tr ${accent.hero} opacity-10 blur-3xl`}
          style={{ animationDelay: '1.6s' }}
        />

        <div className="relative p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div
                className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${accent.hero} text-white shadow-lg ${accent.shadow}`}
              >
                <span aria-hidden="true" className="bank-halo absolute inset-0 rounded-2xl border-2 border-white/50" />
                <Icon name={icon} size={22} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="m-0 text-base font-black leading-6 text-[var(--label)] sm:text-lg">{title}</h2>
                  {badge && (
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${accent.soft}`}>
                      {badge}
                    </span>
                  )}
                </div>
                <p className="m-0 mt-1 text-[11px] leading-5 text-[var(--label-2)] sm:text-xs">{caption}</p>
              </div>
            </div>

            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>

          {kpis.length > 0 && (
            <div className="bank-stagger mt-3.5 grid grid-cols-3 gap-1.5 sm:mt-4 sm:gap-3">
              {kpis.map((kpi, index) => (
                <div
                  key={kpi.label}
                  style={{ '--i': index }}
                  className="flex min-w-0 flex-col items-start gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-2 sm:flex-row sm:items-center sm:gap-2.5 sm:p-3"
                >
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-xl sm:h-9 sm:w-9 ${kpi.tile}`}>
                    <Icon name={kpi.icon} size={15} />
                  </span>
                  <div className="min-w-0 w-full">
                    <span className="block truncate text-[10px] font-bold text-[var(--label-3)]" title={kpi.label}>
                      {kpi.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] font-black text-[var(--label)] sm:text-[13px]">
                      {fa(kpi.value)}
                      {kpi.suffix ? (
                        <span className="text-[9.5px] font-bold text-[var(--label-3)] sm:text-[10px]"> {kpi.suffix}</span>
                      ) : null}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {showSearch && (
        <div className="sticky top-[calc(var(--sat,0px)+56px)] z-20 -mx-1 px-1 py-0.5">
          <div className="flex items-center gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface)]/90 p-1.5 shadow-sm backdrop-blur-md">
            <Icon name="magnifier" size={16} className="ms-1.5 shrink-0 text-[var(--label-3)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={event => onSearch?.(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 min-w-0 flex-1 bg-transparent text-[13px] font-bold text-[var(--label)] outline-none placeholder:font-medium placeholder:text-[var(--label-3)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearch?.('')}
                aria-label="پاک کردن جستجو"
                className="bank-lift grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-xs font-black text-[var(--label-2)]"
              >
                ✕
              </button>
            )}
            {sortOptions && (
              <select
                value={sortBy}
                onChange={event => onSort?.(event.target.value)}
                aria-label="مرتب‌سازی نتایج"
                title="مرتب‌سازی نتایج"
                className="h-8 w-32 shrink-0 cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2 text-[11px] font-bold text-[var(--label-2)] outline-none transition-colors focus:border-amber-500"
              >
                {sortOptions.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
            {resultCount != null && (
              <span className="shrink-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-black text-[var(--label-2)]">
                {fa(resultCount)} مورد
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
