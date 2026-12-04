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
    <div className="card p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-blue-500/20 shadow-xs space-y-3.5">
      <div className="flex items-start justify-between gap-3 border-b border-[var(--sep)] pb-3 flex-wrap">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <CardIcon name="sparkles" tone="blue" size="md" />
          <div className="min-w-0">
            <h3 className="m-0 text-[15px] font-black leading-6 text-[var(--label)]">
              <span>بانک جامع ۶۹ مکمل تخصصی ورزشی و دارویی</span>
            </h3>
            <p className="m-0 mt-0.5 text-[11.5px] leading-4 text-[var(--label-2)]">
              مکمل‌های مصرفی را برای رهگیری روزانه انتخاب کنید.
            </p>
          </div>
        </div>

        <label className="inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1.5 sm:w-auto">
          <input
            type="checkbox"
            checked={showMedicalInTodayCard}
            onChange={onToggleShowMedicalInCard}
            className="accent-blue-600 w-4 h-4 rounded cursor-pointer"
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
            type="search"
            aria-label="جست‌وجوی مکمل"
            value={supplementQuery}
            onChange={e => setSupplementQuery(e.target.value)}
            placeholder="نام مکمل را جست‌وجو کنید"
            className="w-full min-h-11 pe-3.5 ps-10 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {SUPPLEMENT_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={supplementCategory === cat.id}
              onClick={() => setSupplementCategory(cat.id)}
              className={`shrink-0 min-h-11 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                supplementCategory === cat.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {group.items.map(sup => {
                const isChecked = activeMedicalSupplements.includes(sup.id) || activeMedicalSupplements.includes(sup.name)
                return (
                  <label
                    key={sup.id}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-blue-500 ${
                      isChecked
                        ? 'border-blue-500/40 bg-blue-500/10'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] hover:border-blue-500/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block break-words text-sm font-bold text-[var(--label)]">{sup.name}</span>
                      {sup.tag && <span className="text-xs text-[var(--label-2)]">{sup.tag}</span>}
                      {(sup.defaultDosage || sup.defaultTiming) && (
                        <span className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-[var(--label-2)]">
                          {sup.defaultDosage && <span className="font-semibold text-[var(--label)]">{sup.defaultDosage}</span>}
                          {sup.defaultTiming && <span>{sup.defaultTiming}</span>}
                        </span>
                      )}
                    </div>
                    <div className="shrink-0 self-center">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleSupplement(sup.id)}
                        aria-label={sup.name}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className="grid size-9 place-items-center rounded-xl bg-blue-500/10 text-blue-700 transition-colors peer-checked:bg-blue-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-500 dark:text-blue-300"
                      >
                        <Icon name={isChecked ? 'check' : 'plus'} size={17} />
                      </span>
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
