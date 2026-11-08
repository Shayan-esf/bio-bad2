import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SUPPLEMENT_CATEGORIES, formatSupplementsForWhatsApp } from '@domains/nutrition/lib/supplements/supplement-catalog.js'

export default function SupplementStacksTab({
  categoryFilter,
  filteredStacks,
  filteredSupplementCatalog,
  handleOpenAssignModal,
  setCategoryFilter,
  toast = () => {},
}) {
  return (
<div className="space-y-5">
  {/* Stacks Header */}
  <div className="flex items-center justify-between">
    <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
      <Icon name="bolt" size={16} className="text-purple-500" />
      <span>استک‌های تخصصی مکمل‌های ورزشی بیوپاد</span>
    </h3>
    <span className="text-xs text-[var(--label-3)]">
      {toPersianDigits(filteredStacks.length)} استک استاندارد
    </span>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {filteredStacks.map(stack => (
      <div
        key={stack.id}
        className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-purple-500/40 transition-all flex flex-col justify-between space-y-4"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-black text-[var(--label)] m-0">
              {stack.name}
            </h4>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
              {toPersianDigits(stack.supplements.length)} مکمل
            </span>
          </div>

          <p className="text-xs text-[var(--label-2)] m-0">
            {stack.target}
          </p>

          {/* Supplements items list */}
          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-1.5">
            {stack.supplements.map((sup, sIdx) => (
              <div
                key={sIdx}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-bold text-[var(--label)] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  {sup.name}
                </span>
                <span className="text-[11px] text-[var(--label-3)]">
                  {sup.dosage} • {sup.timing}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              const text = formatSupplementsForWhatsApp(stack.supplements, 'شاگرد گرامی')
              navigator.clipboard?.writeText(text)
              toast(`متن استک «${stack.name}» کپی شد.`)
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer flex items-center gap-1"
          >
            <span>کپی پروتکل</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAssignModal('supplement', stack.name, stack)}
            className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-purple-600 hover:bg-purple-500 shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Icon name="check" size={13} />
            <span>اعمال استک به شاگرد</span>
          </button>
        </div>
      </div>
    ))}
  </div>

  {/* Full Supplement Catalog 69 Items */}
  <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Icon name="shield" size={16} className="text-purple-500" />
        <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
          کاتالوگ جامع ۶۹ مکمل ورزشی و فیتنس با دوز و زمان‌بندی علمی
        </h4>
      </div>

      {/* Categories */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
        {SUPPLEMENT_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryFilter(cat.id)}
            className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              categoryFilter === cat.id
                ? 'bg-purple-600 text-white font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto p-1">
      {filteredSupplementCatalog.map(item => (
        <div
          key={item.id}
          className="p-3 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--sep)] space-y-1 hover:border-purple-500/40 transition-colors"
        >
          <div className="text-xs font-black text-[var(--label)] flex items-center justify-between">
            <span>{item.name}</span>
            <span className="text-[10px] text-[var(--label-3)] font-normal">
              {item.defaultDosage}
            </span>
          </div>
          <div className="text-[11px] text-[var(--label-2)]">
            زمان: {item.defaultTiming}
          </div>
          <div className="text-[10px] text-[var(--label-3)] truncate">
            طریقه: {item.defaultMethod}
          </div>
        </div>
      ))}
    </div>
  </div>
</div>
  )
}
