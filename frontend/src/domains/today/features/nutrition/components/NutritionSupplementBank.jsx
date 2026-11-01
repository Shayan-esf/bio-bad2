import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { SUPPLEMENT_CATEGORIES } from '../../../../nutrition/lib/supplements/supplement-catalog.js'

export default function NutritionSupplementBank({
  activeMedicalSupplements,
  showMedicalInTodayCard,
  onToggleShowMedicalInCard,
  supplementQuery,
  setSupplementQuery,
  supplementCategory,
  setSupplementCategory,
  groupedSupplements,
  onToggleSupplement,
}) {
  return (
    <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-purple-500/20 shadow-xs space-y-3.5">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <CardIcon name="sparkles" tone="purple" size="md" />
          <div>
            <h3 className="m-0 text-[15px] font-black text-[var(--label)] flex items-center gap-2">
              <span>بانک جامع ۶۹ مکمل تخصصی ورزشی و دارویی</span>
              <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[10px] font-mono">
                {toPersianDigits(activeMedicalSupplements.length)} مکمل فعال
              </span>
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)] mt-0.5">
              تیک زدن مکمل‌های مدنظر برای رهگیری روزانه، یادآور مصرف و نمایش در صفحه اصلی
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer bg-[var(--surface-2)] border border-[var(--sep)] px-2.5 py-1.5 rounded-xl shrink-0">
          <input
            type="checkbox"
            checked={showMedicalInTodayCard}
            onChange={onToggleShowMedicalInCard}
            className="accent-indigo-500 w-4 h-4 rounded cursor-pointer"
          />
          <span className="text-[11.5px] font-bold text-[var(--label)] select-none">
            نمایش در کارت صفحه اصلی
          </span>
        </label>
      </div>

      {/* Supplement Search & Category Tabs */}
      <div className="space-y-2">
        <div className="relative">
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
            <Icon name="search" size={13} />
          </span>
          <input
            type="text"
            value={supplementQuery}
            onChange={e => setSupplementQuery(e.target.value)}
            placeholder="مکمل مد نظر خود را جست و جو نمایید! (مثال: کراتین، پروتئین وی، زینک، منیزیم سیترات)..."
            className="w-full pe-3.5 ps-10 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {SUPPLEMENT_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSupplementCategory(cat.id)}
              className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                supplementCategory === cat.id
                  ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Supplement Roster Grid grouped by timing window */}
      <div className="max-h-80 overflow-y-auto pe-1 scrollbar-thin space-y-3">
        {groupedSupplements.map(group => (
          <div key={group.id} className="space-y-2">
            {/* Window Header */}
            <div className="flex items-center gap-2">
              <span className={`w-6 h-6 rounded-lg ${group.bg} ${group.color} flex items-center justify-center shrink-0`}>
                <Icon name={group.icon} size={12} />
              </span>
              <span className="text-[11px] font-black text-[var(--label)]">{group.label}</span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] border border-[var(--sep)]">
                {toPersianDigits(group.items.length)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {group.items.map(sup => {
                const isChecked = activeMedicalSupplements.includes(sup.id) || activeMedicalSupplements.includes(sup.name)
                return (
                  <label
                    key={sup.id}
                    className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1.5 cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-purple-500/10 border-purple-500/40 shadow-xs'
                        : 'bg-[var(--surface-2)] border-[var(--sep)] opacity-80 hover:opacity-100 hover:border-purple-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSupplement(sup.id)}
                          className="accent-purple-600 w-4 h-4 rounded cursor-pointer shrink-0"
                        />
                        <span className="text-xs font-black text-[var(--label)] truncate">
                          {sup.name}
                        </span>
                      </div>
                      {sup.tag && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-[var(--surface)] text-purple-600 dark:text-purple-400 border border-[var(--sep)] shrink-0">
                          {sup.tag}
                        </span>
                      )}
                    </div>

                    {/* Timing window badge */}
                    <span className={`inline-flex items-center gap-1 text-[8.5px] px-1.5 py-0.5 rounded-md border border-[var(--sep)] font-bold self-start ${group.bg} ${group.color}`}>
                      <Icon name={group.icon} size={8} />
                      {group.label}
                    </span>

                    <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-1">
                      <span>دوز: {sup.defaultDosage}</span>
                      <span className="truncate">{sup.defaultTiming}</span>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>
        ))}

        {groupedSupplements.length === 0 && (
          <div className="p-6 text-center text-xs font-bold text-[var(--label-3)]">
            مکملی با این جست و جو یافت نشد.
          </div>
        )}
      </div>
    </div>
  )
}
