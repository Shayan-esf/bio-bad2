import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

function SheetHeader({ title, subtitle, close }) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[15px] font-black text-[var(--label)]">{title}</div>
        {subtitle && (
          <div className="mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">{subtitle}</div>
        )}
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="بستن"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
      >
        <Icon name="xmark" size={14} />
      </button>
    </div>
  )
}

function OptionRow({ active, icon, label, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-start transition-colors ${
        active
          ? 'border-emerald-500/40 bg-emerald-500/10'
          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--label-3)]'
      }`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
          active ? 'bg-emerald-600 text-white' : 'bg-[var(--surface-2)] text-[var(--label-2)]'
        }`}
      >
        <Icon name={icon} size={14} />
      </span>
      <span
        className={`min-w-0 flex-1 truncate text-[12px] font-bold ${
          active ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--label)]'
        }`}
      >
        {label}
      </span>
      {active && <Icon name="check" size={14} className="shrink-0 text-emerald-600" />}
    </button>
  )
}

function SheetSection({ icon, title, children }) {
  return (
    <div className="mt-3 first:mt-0">
      <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[10.5px] font-black text-[var(--label-3)]">
        <Icon name={icon} size={11} />
        <span>{title}</span>
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  )
}

export function CatalogFilterSheet({
  categoryOptions = [],
  initialCategory = 'all',
  tags = [],
  initialFilters = {},
  onApply,
  close
}) {
  const [category, setCategory] = useState(initialFilters.category || initialCategory || 'all')
  const [inStockOnly, setInStockOnly] = useState(Boolean(initialFilters.inStockOnly))
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice ?? '')
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice ?? '')
  const [selectedTags, setSelectedTags] = useState(Array.isArray(initialFilters.selectedTags) ? initialFilters.selectedTags : [])

  const toggleTag = tagId => {
    setSelectedTags(prev => (prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]))
  }

  const apply = () => {
    onApply?.({
      category,
      inStockOnly,
      minPrice: minPrice !== '' ? Number(minPrice) : '',
      maxPrice: maxPrice !== '' ? Number(maxPrice) : '',
      selectedTags
    })
    close()
  }

  const reset = () => {
    setCategory('all')
    setInStockOnly(false)
    setMinPrice('')
    setMaxPrice('')
    setSelectedTags([])
  }

  return (
    <div className="text-start space-y-4" dir="rtl">
      <SheetHeader
        title="فیلتر محصولات"
        subtitle="بر اساس موجودی، قیمت و ویژگی‌ها فیلتر کنید"
        close={close}
      />

      {/* In-stock toggle */}
      <label className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-3 cursor-pointer">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Icon name="checkCircle" size={14} />
          </span>
          <div>
            <div className="text-[11.5px] font-black text-[var(--label)]">فقط کالاهای موجود</div>
            <div className="text-[9.5px] text-[var(--label-3)]">نمایش مواردی که امکان ثبت سفارش دارند</div>
          </div>
        </div>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={e => setInStockOnly(e.target.checked)}
          className="h-4.5 w-4.5 accent-emerald-600 rounded-md cursor-pointer"
        />
      </label>

      {/* Price Range */}
      <SheetSection icon="creditCard" title="محدوده قیمت (تومان)">
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <label className="block text-[9.5px] font-bold text-[var(--label-3)]">از (حداقل)</label>
            <input
              type="number"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              placeholder="مثال: ۵۰۰۰۰۰"
              className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-[9.5px] font-bold text-[var(--label-3)]">تا (حداکثر)</label>
            <input
              type="number"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              placeholder="مثال: ۲۰۰۰۰۰۰"
              className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
              dir="ltr"
            />
          </div>
        </div>
      </SheetSection>

      {/* Category options */}
      <SheetSection icon="grid" title="دسته‌بندی">
        <div className="max-h-48 overflow-y-auto space-y-1.5 pr-0.5">
          {categoryOptions.map(option => (
            <OptionRow
              key={option.id}
              active={category === option.id}
              icon={option.icon}
              label={option.label}
              onSelect={() => setCategory(option.id)}
            />
          ))}
        </div>
      </SheetSection>

      {/* Tags chips */}
      {tags.length > 0 && (
        <SheetSection icon="tag" title="برچسب‌ها و ویژگی‌ها">
          <div className="flex flex-wrap gap-1.5 pt-1">
            {tags.map(t => {
              const active = selectedTags.includes(t.id || t.label)
              return (
                <button
                  key={t.id || t.label}
                  type="button"
                  onClick={() => toggleTag(t.id || t.label)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-all ${
                    active
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-emerald-500/50'
                  }`}
                >
                  <Icon name="tag" size={10} />
                  <span>{t.label || t.id}</span>
                </button>
              )
            })}
          </div>
        </SheetSection>
      )}

      {/* Footer buttons */}
      <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3">
        <button
          type="button"
          onClick={reset}
          className="h-10 shrink-0 rounded-xl border border-[var(--border)] px-3.5 text-[11.5px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          پاک کردن
        </button>
        <button
          type="button"
          onClick={apply}
          className="h-10 flex-1 rounded-xl bg-emerald-600 text-[12px] font-black text-white shadow-xs transition-transform active:scale-[0.99]"
        >
          اعمال فیلتر
        </button>
      </div>
    </div>
  )
}

export function CatalogSortSheet({ options = [], current, onPick, close }) {
  return (
    <div className="text-start">
      <SheetHeader title="مرتب‌سازی" subtitle="ترتیب نمایش محصولات" close={close} />

      <div className="space-y-1.5">
        {options.map(option => (
          <OptionRow
            key={option.id}
            active={current === option.id}
            icon="arrowDown"
            label={option.label}
            onSelect={() => {
              onPick?.(option.id)
              close()
            }}
          />
        ))}
      </div>
    </div>
  )
}
