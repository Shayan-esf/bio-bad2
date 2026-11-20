import React, { useEffect, useRef, useState } from 'react'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import ProductCard from './ProductCard.jsx'
import { CatalogFilterSheet, CatalogSortSheet } from './CatalogSheets.jsx'

const CATEGORY_ICONS = {
  all: 'grid',
  supplements: 'sparkles',
  care: 'droplet',
  apparel: 'tag',
  equipment: 'kettlebell',
  other: 'package'
}

const CATEGORIES = [
  { id: 'all', label: 'همه محصولات', icon: 'grid' },
  { id: 'supplements', label: 'مکمل‌های ورزشی', icon: 'sparkles' },
  { id: 'care', label: 'مراقبت و ریکاوری', icon: 'droplet' },
  { id: 'apparel', label: 'پوشاک ورزشی', icon: 'tag' },
  { id: 'equipment', label: 'تجهیزات و لوازم', icon: 'kettlebell' }
]

const productPhoto = product => product?.image || product?.images?.[0] || ''

const SORTS = [
  { id: 'popular', label: 'پربازدیدترین' },
  { id: 'lowestPrice', label: 'ارزان‌ترین' },
  { id: 'highestPrice', label: 'گران‌ترین' },
  { id: 'newest', label: 'جدیدترین' }
]

export default function ProductCatalog({
  products = [],
  categories = [],
  tags = [],
  loading = false,
  error = null,
  filters = {},
  setCategory,
  setSearch,
  setSort,
  applyFilters,
  onRefresh,
  isAdmin = false,
  onOpenAdminModal
}) {
  const currentCategory = filters.category || 'all'
  const currentSort = filters.sort || 'popular'
  const searchQuery = filters.search || ''
  const totalCategoryCount = categories.reduce((sum, c) => sum + (Number(c.count) || 0), 0)
  const categoryChips = categories.length > 0
    ? [
        { id: 'all', label: 'همه محصولات', icon: 'grid', count: totalCategoryCount },
        ...categories.map(c => ({
          id: c.id,
          label: c.label || c.id,
          icon: CATEGORY_ICONS[c.id] || 'package',
          count: Number(c.count) || 0
        }))
      ]
    : CATEGORIES

  const openSheet = useUI(s => s.openSheet)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef(null)

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  // Keep the last photo seen per category so tiles don't lose their image when a filter narrows the list.
  const photoCache = useRef({})
  for (const product of products) {
    const id = product?.category || 'other'
    const photo = productPhoto(product)
    if (photo && !photoCache.current[id]) photoCache.current[id] = photo
  }
  const firstPhoto = Object.values(photoCache.current)[0] || ''

  const currentSortLabel = SORTS.find(s => s.id === currentSort)?.label || SORTS[0].label
  const activeFilterCount =
    (currentCategory !== 'all' ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.minPrice !== '' && filters.minPrice != null ? 1 : 0) +
    (filters.maxPrice !== '' && filters.maxPrice != null ? 1 : 0) +
    (filters.selectedTags?.length ? 1 : 0)

  const openFilterSheet = () => openSheet(close => (
    <CatalogFilterSheet
      categoryOptions={categoryChips}
      initialCategory={currentCategory}
      tags={tags}
      initialFilters={filters}
      onApply={newFilters => {
        if (applyFilters) {
          applyFilters(newFilters)
        } else if (newFilters.category && newFilters.category !== currentCategory) {
          setCategory(newFilters.category)
        }
      }}
      close={close}
    />
  ))

  const openSortSheet = () => openSheet(close => (
    <CatalogSortSheet
      options={SORTS}
      current={currentSort}
      onPick={sortId => setSort(sortId)}
      close={close}
    />
  ))

  const pillBase = 'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border text-[11px] font-bold transition-colors'
  const pillIdle = 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:border-[var(--label-3)]'
  const pillOn = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'

  return (
    <div className="space-y-4">
      {/* Category tiles: photo-first, horizontally scrollable when the shelf grows */}
      {categoryChips.length > 1 && (
        <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categoryChips.map(c => {
            const active = currentCategory === c.id
            const photo = c.image || photoCache.current[c.id] || (c.id === 'all' ? firstPhoto : '')
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory?.(c.id)}
                aria-pressed={active}
                data-category-card={c.id}
                className={`relative h-[86px] w-[108px] shrink-0 snap-start overflow-hidden rounded-xl border transition-all active:scale-[0.97] ${
                  active
                    ? 'border-emerald-600 shadow-md shadow-emerald-900/25 ring-2 ring-emerald-500/60'
                    : 'border-[var(--border)] hover:border-emerald-500/40'
                }`}
              >
                {photo ? (
                  <img src={photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <span
                    className={`absolute inset-0 flex items-center justify-center bg-emerald-500/10 ${
                      active ? 'text-emerald-600' : 'text-emerald-600/80 dark:text-emerald-400'
                    }`}
                  >
                    <Icon name={c.icon || 'package'} size={20} />
                  </span>
                )}
                {active && <span className="absolute inset-0 bg-emerald-700/25" />}
                <span className="absolute inset-x-0 bottom-0 bg-black/35 px-1.5 pb-1.5 pt-2.5 backdrop-blur-[6px]">
                  <span className="line-clamp-2 text-center text-[9.5px] font-black leading-3.5 text-white drop-shadow-sm">
                    {c.label}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Compact toolbar: sort, count, filter sheet, search */}
      <div className="flex items-center gap-1.5">
        {searchOpen ? (
          <>
            <div className="relative flex-1">
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearch(e.target.value)}
                placeholder="جستجوی نام مکمل، برند (وی، کراتین، کمربند...)"
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pe-9 ps-3 text-[12px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-emerald-500"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] hover:text-[var(--label)]"
                >
                  <Icon name="xmark" size={14} />
                </button>
              ) : (
                <div className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
                  <Icon name="magnifier" size={15} />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="بستن جستجو"
              className={`${pillBase} ${pillIdle} w-10`}
            >
              <Icon name="chevronUp" size={15} />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={openFilterSheet}
              aria-label="فیلتر محصولات"
              className={`${pillBase} px-2.5 ${activeFilterCount > 0 ? pillOn : pillIdle}`}
            >
              <Icon name="filter" size={15} />
              <span>فیلتر</span>
              {activeFilterCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[9px] font-black text-white">
                  {toPersianDigits(activeFilterCount)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="جستجو"
              className={`${pillBase} w-10 ${searchQuery ? pillOn : pillIdle}`}
            >
              <Icon name="magnifier" size={16} />
            </button>

            {isAdmin && onOpenAdminModal && (
              <button
                type="button"
                onClick={onOpenAdminModal}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11px] font-black text-white shadow-xs transition-transform active:scale-95"
              >
                <Icon name="plus" size={14} />
                <span className="hidden sm:inline">افزودن محصول</span>
              </button>
            )}

            <button
              type="button"
              onClick={openSortSheet}
              aria-label="مرتب‌سازی"
              className={`${pillBase} ms-auto px-2.5 ${currentSort !== 'popular' ? pillOn : pillIdle}`}
            >
              <Icon name="arrowDown" size={14} className="shrink-0" />
              <span className="max-w-[120px] truncate">{currentSortLabel}</span>
              <Icon name="chevronDown" size={12} className="shrink-0 text-[var(--label-3)]" />
            </button>
          </>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-black text-white"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map(n => (
            <div
              key={n}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] animate-pulse"
            >
              <div className="aspect-[4/3] w-full bg-[var(--surface-2)]" />
              <div className="space-y-2 p-3">
                <div className="h-2.5 w-1/3 rounded-sm bg-[var(--surface-2)]" />
                <div className="h-3.5 w-4/5 rounded-sm bg-[var(--surface-2)]" />
                <div className="h-3.5 w-3/5 rounded-sm bg-[var(--surface-2)]" />
                <div className="h-4 w-1/2 rounded-sm bg-[var(--surface-2)]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-12 text-center">
          <Icon name="package" size={40} className="mx-auto mb-2 text-[var(--label-3)]" />
          <h4 className="text-[13px] font-black text-[var(--label)]">کالایی یافت نشد</h4>
          <p className="mt-1 text-[11px] font-medium text-[var(--label-3)]">
            با فیلتر یا جستجوی دیگری مجدداً تلاش کنید.
          </p>
          {(searchQuery || currentCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setCategory('all')
              }}
              className="mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-1.5 text-[11px] font-bold text-[var(--label)]"
            >
              پاک کردن فیلترها
            </button>
          )}
        </div>
      )}

      {/* Products: one column on phones, two on wider screens */}
      {!loading && products.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
