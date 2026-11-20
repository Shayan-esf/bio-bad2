import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  BIOPOD_ADDONS,
  ADDON_GROUPS,
  ADDON_ACCESS,
} from '@domains/addons/lib/addons-data.js'
import { ADDON_GROUP_ORDER, sortAddonsForMarket } from '@domains/addons/lib/addons-market.js'
import {
  addonStatusOf,
  isAddonActive,
  activateAddon,
  activeAddonsCount,
  canAccessAddon,
  ADDON_STATUS,
} from '@domains/addons/lib/addon-store.js'
import { effectiveSubscription } from '@domains/subscription/index.js'
import AddonSubscriptionModal from './AddonSubscriptionModal.jsx'
import AddonMarketCard from './AddonMarketCard.jsx'
import { isLocalhost } from '@app/lib/dev-auth.js'

const SORTS = [
  { id: 'priority', fa: 'پیشنهاد بیوپاد', en: 'Recommended' },
  { id: 'popular', fa: 'محبوب‌ترین', en: 'Most installed' },
  { id: 'rating', fa: 'بالاترین امتیاز', en: 'Top rated' },
]

const ACCESS_FILTERS = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'free', fa: 'رایگان', en: 'Free' },
  { id: 'plus', fa: 'پلاس', en: 'Plus' },
  { id: 'pro', fa: 'پریمیوم', en: 'Premium' },
]

const DEVICE_FILTERS = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'phone', fa: 'فقط گوشی', en: 'Phone only' },
  { id: 'band', fa: 'نیازمند پایشگر', en: 'Needs a band' },
]

const STATUS_FILTERS = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'active', fa: 'فعال‌های من', en: 'My active' },
  { id: 'available', fa: 'آماده فعال‌سازی', en: 'Not activated' },
]

function formatInstalls(value, isFa) {
  const count = Number(value) || 0
  if (count >= 1000) {
    const short = (Math.round((count / 1000) * 10) / 10).toString().replace(/\.0$/, '')
    return isFa ? `${toPersianDigits(short)} هزار` : `${short}k`
  }
  return isFa ? toPersianDigits(count) : String(count)
}

function AccessChip({ addon, isFa }) {
  const meta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
  return (
    <span
      className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-black"
      style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
    >
      {isFa ? meta.label : meta.labelEn}
    </span>
  )
}

function FeaturedAddonCard({ addon, isFa, onOpen }) {
  const primary = addon.colors?.[0] || '#0284C7'
  const secondary = addon.colors?.[1] || primary

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative w-[250px] shrink-0 snap-start overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface-card)] p-3.5 text-start shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.99]"
      style={{ backgroundImage: `linear-gradient(150deg, ${primary}16 0%, var(--surface-card) 62%)` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-8 -top-10 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-30"
        style={{ background: primary }}
      />
      <div className="relative">
        <div className="flex items-start justify-between gap-2">
          <div
            className="grid h-11 w-11 place-items-center rounded-[14px] text-white shadow-sm"
            style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
          >
            <Icon name={addon.icon || 'sparkles'} size={20} />
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-[10px] font-black text-[#D97706] dark:text-[#F59E0B]">
              <Icon name="starFill" size={10} />
              {toPersianDigits(Number(addon.rating).toFixed(1))}
            </span>
            <AccessChip addon={addon} isFa={isFa} />
          </div>
        </div>

        <h3 className="mt-3 line-clamp-1 text-[13.5px] font-black text-[var(--label)]">
          {isFa ? addon.name : addon.englishName}
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[34px] text-[11px] leading-relaxed text-[var(--label-2)]">
          {addon.tagline}
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-bold text-[var(--label-3)]">
            <Icon name="download" size={11} />
            <span className="truncate">
              {formatInstalls(addon.installs, isFa)} {isFa ? 'نصب' : 'installs'}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0284C7] px-2.5 py-1 text-[10px] font-black text-white shadow-sm">
            {isFa ? 'مشاهده' : 'View'}
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={10} />
          </span>
        </div>
      </div>
    </button>
  )
}

function FilterRow({ label, options, value, onChange, isFa, columns }) {
  return (
    <div>
      <div className="mb-1.5 text-[10.5px] font-black text-[var(--label-3)]">{label}</div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {options.map(option => {
          const active = value === option.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              className={`h-9 rounded-xl border text-[10.5px] font-bold transition-colors ${
                active
                  ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]'
              }`}
            >
              {isFa ? option.fa : option.en}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function AddonsMarketplaceView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const user = useStore(s => s.user)
  const isAdmin = Boolean(user?.admin || isLocalhost())
  const currentSub = useMemo(() => effectiveSubscription(S?.subscription), [S?.subscription])
  const [blockedAddon, setBlockedAddon] = useState(null)

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sort, setSort] = useState('priority')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [accessFilter, setAccessFilter] = useState('all')
  const [deviceFilter, setDeviceFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const allAddons = useMemo(
    () => BIOPOD_ADDONS.filter(addon => isAdmin || addon.id !== 'readiness_recovery'),
    [isAdmin]
  )

  const activeAddonsList = useMemo(
    () => allAddons.filter(addon => isAddonActive(S, addon.id)),
    [allAddons, S]
  )

  const totalCount = allAddons.length
  const activeCount = useMemo(() => activeAddonsCount(S), [S])
  const freeCount = useMemo(() => allAddons.filter(addon => addon.access === 'free').length, [allAddons])
  const availableCount = useMemo(
    () => allAddons.filter(addon => addonStatusOf(S, addon.id) === ADDON_STATUS.removed).length,
    [allAddons, S]
  )
  const progress = totalCount ? Math.min(100, Math.round((activeCount / totalCount) * 100)) : 0

  const query = search.trim().toLowerCase()
  const isSearching = query.length > 0
  const activeFilterCount = [
    accessFilter !== 'all',
    deviceFilter !== 'all',
    statusFilter !== 'all',
  ].filter(Boolean).length

  const baseList = useMemo(() => {
    return allAddons.filter(addon => {
      if (selectedCategory !== 'all' && addon.group !== selectedCategory) return false
      if (accessFilter !== 'all' && addon.access !== accessFilter) return false
      if (deviceFilter === 'phone' && addon.needs !== 'phone') return false
      if (deviceFilter === 'band' && addon.needs === 'phone') return false
      if (statusFilter === 'active' && !isAddonActive(S, addon.id)) return false
      if (statusFilter === 'available' && addonStatusOf(S, addon.id) !== ADDON_STATUS.removed) return false
      if (!query) return true

      const haystack = [
        addon.name,
        addon.englishName,
        addon.tagline,
        ADDON_GROUPS[addon.group]?.label,
        ADDON_GROUPS[addon.group]?.labelEn,
        ...(addon.features || []).map(feature => feature.title),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [allAddons, selectedCategory, accessFilter, deviceFilter, statusFilter, S, query])

  const sortedList = useMemo(() => sortAddonsForMarket(baseList, sort), [baseList, sort])

  const shelves = useMemo(() => {
    const groupIds = selectedCategory === 'all' ? ADDON_GROUP_ORDER : [selectedCategory]
    return groupIds
      .filter(groupId => ADDON_GROUPS[groupId])
      .map(groupId => ({
        id: groupId,
        group: ADDON_GROUPS[groupId],
        items: sortAddonsForMarket(
          baseList.filter(addon => addon.group === groupId),
          sort
        ),
      }))
      .filter(shelf => shelf.items.length > 0)
  }, [baseList, selectedCategory, sort])

  const isDefaultView =
    !isSearching &&
    selectedCategory === 'all' &&
    accessFilter === 'all' &&
    deviceFilter === 'all' &&
    statusFilter === 'all'

  const featured = useMemo(() => {
    if (!isDefaultView || sort !== 'priority') return []
    const candidates = allAddons.filter(
      addon => addonStatusOf(S, addon.id) === ADDON_STATUS.removed
    )
    return sortAddonsForMarket(candidates, 'priority').slice(0, 4)
  }, [allAddons, S, isDefaultView, sort])

  const resetFilters = () => {
    setAccessFilter('all')
    setDeviceFilter('all')
    setStatusFilter('all')
    setSelectedCategory('all')
    setSort('priority')
    setSearch('')
  }

  const handleSelectAddon = addon => nav(`/addons/${addon.id}`)

  const handleQuickActivate = (event, addon) => {
    event.stopPropagation()
    if (!isAdmin && !canAccessAddon(currentSub.tier, addon, S)) {
      setBlockedAddon(addon)
      return
    }
    activateAddon(update, addon.id, toast, isFa)
  }

  return (
    <div className="narrow pb-20">
      <header className="mb-4 mt-2 flex items-start justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--label-3)]">
            <Icon name="layers" size={12} />
            {isFa ? 'کتابخانه ماژول‌ها' : 'Module library'}
          </div>
          <h1 className="text-[21px] font-black leading-tight tracking-tight text-[var(--label)]">
            {isFa ? 'افزودنی‌های بیوپاد' : 'BioPad Add-ons'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => nav(-1)}
          aria-label={isFa ? 'بازگشت' : 'Back'}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--label)] shadow-xs transition-all hover:bg-[var(--surface-2)] active:scale-95"
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} />
        </button>
      </header>

      <section className="relative mb-4 overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface-card)] p-4 shadow-sm">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-16 -top-20 h-44 w-44 rounded-full bg-[#0284C7]/15 blur-3xl"
        />
        <div className="relative">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-[var(--label-2)]">
              <span className="h-2 w-2 rounded-full bg-[#0284C7]" />
              {isFa ? 'کتابخانه افزودنی‌های تو' : 'Your add-on library'}
            </span>
            <span className="whitespace-nowrap rounded-full bg-[#0284C7]/10 px-2 py-0.5 text-[10px] font-black text-[#0284C7]">
              {toPersianDigits(progress)}٪
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-[26px] font-black leading-none text-[var(--label)]">
              {toPersianDigits(activeCount)}
            </span>
            <span className="text-[12px] font-bold text-[var(--label-2)]">
              {isFa
                ? `از ${toPersianDigits(totalCount)} ماژول فعال`
                : `of ${toPersianDigits(totalCount)} modules active`}
            </span>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #0284C7, #38BDF8)' }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-bold text-[var(--label-3)]">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              {isFa
                ? `${toPersianDigits(freeCount)} رایگان`
                : `${toPersianDigits(freeCount)} free`}
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              {isFa
                ? `${toPersianDigits(availableCount)} آماده فعال‌سازی`
                : `${toPersianDigits(availableCount)} ready to activate`}
            </span>
          </div>
        </div>
      </section>

      <div className="mb-3 flex items-center gap-2">
        <label className="relative block flex-1">
          <Icon
            name="magnifier"
            size={15}
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
          />
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder={
              isFa
                ? 'جست‌وجو: خواب، کافئین، کالری، HRV…'
                : 'Search: sleep, caffeine, calories, HRV…'
            }
            className="h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] ps-9 pe-9 text-[11.5px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[#0284C7]/60"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={isFa ? 'پاک کردن جست‌وجو' : 'Clear search'}
              className="absolute end-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--label-3)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
            >
              <Icon name="xmark" size={11} />
            </button>
          )}
        </label>

        <button
          type="button"
          onClick={() => setFiltersOpen(open => !open)}
          aria-expanded={filtersOpen}
          aria-label={isFa ? 'فیلترها' : 'Filters'}
          className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition-colors ${
            filtersOpen || activeFilterCount > 0
              ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0284C7]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="filter" size={16} />
          {activeFilterCount > 0 && (
            <span className="absolute -end-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#0284C7] px-1 text-[9px] font-black text-white">
              {toPersianDigits(activeFilterCount)}
            </span>
          )}
        </button>
      </div>

      {filtersOpen && (
        <div className="mb-4 space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-3.5 shadow-sm">
          <FilterRow
            label={isFa ? 'وضعیت' : 'Status'}
            options={STATUS_FILTERS}
            value={statusFilter}
            onChange={setStatusFilter}
            isFa={isFa}
            columns={3}
          />
          <FilterRow
            label={isFa ? 'نوع دسترسی' : 'Access'}
            options={ACCESS_FILTERS}
            value={accessFilter}
            onChange={setAccessFilter}
            isFa={isFa}
            columns={4}
          />
          <FilterRow
            label={isFa ? 'سخت‌افزار' : 'Hardware'}
            options={DEVICE_FILTERS}
            value={deviceFilter}
            onChange={setDeviceFilter}
            isFa={isFa}
            columns={3}
          />
          <div className="flex items-center justify-between border-t border-[var(--border)] pt-2.5">
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {toPersianDigits(sortedList.length)} {isFa ? 'ماژول' : 'modules'}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[10.5px] font-black text-[#0284C7]"
            >
              <Icon name="arrowPath" size={11} />
              {isFa ? 'پاک کردن فیلترها' : 'Reset filters'}
            </button>
          </div>
        </div>
      )}

      <div className="mb-3 flex items-center gap-1.5 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-black transition-colors ${
            selectedCategory === 'all'
              ? 'border-transparent bg-[var(--label)] text-[var(--surface)] shadow-sm'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="grid" size={12} />
          {isFa ? 'همه' : 'All'}
          <span className="text-[9.5px] opacity-70">{toPersianDigits(totalCount)}</span>
        </button>

        {ADDON_GROUP_ORDER.filter(groupId => ADDON_GROUPS[groupId]).map(groupId => {
          const group = ADDON_GROUPS[groupId]
          const isSelected = selectedCategory === groupId
          const count = allAddons.filter(addon => addon.group === groupId).length
          return (
            <button
              key={groupId}
              type="button"
              onClick={() => setSelectedCategory(groupId)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-black transition-colors ${
                isSelected
                  ? 'border-transparent bg-[var(--label)] text-[var(--surface)] shadow-sm'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]'
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: group.color || '#0284C7' }}
              />
              {isFa ? group.label : group.labelEn}
              <span className="text-[9.5px] opacity-70">{toPersianDigits(count)}</span>
            </button>
          )
        })}
      </div>

      <div className="mb-5 flex items-center gap-1.5 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
        <span className="shrink-0 whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
          {isFa ? 'ترتیب:' : 'Sort:'}
        </span>
        {SORTS.map(option => {
          const isSelected = sort === option.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSort(option.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[10.5px] font-black transition-colors ${
                isSelected
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? option.fa : option.en}
            </button>
          )
        })}
      </div>

      {isSearching ? (
        <section>
          <div className="mb-3 flex items-center justify-between px-0.5">
            <h2 className="min-w-0 truncate text-[14px] font-black text-[var(--label)]">
              {isFa ? `نتایج «${search.trim()}»` : `Results for "${search.trim()}"`}
            </h2>
            <span className="shrink-0 whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
              {toPersianDigits(sortedList.length)} {isFa ? 'ماژول' : 'modules'}
            </span>
          </div>

          {sortedList.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] px-4 py-10 text-center">
              <Icon name="magnifier" size={22} className="mx-auto mb-2 text-[var(--label-3)]" />
              <p className="m-0 text-[12px] font-bold text-[var(--label-2)]">
                {isFa
                  ? 'افزودنی‌ای با این عبارت پیدا نشد.'
                  : 'No add-on matches that search.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 rounded-xl bg-[#0284C7] px-4 py-2 text-[11.5px] font-black text-white"
              >
                {isFa ? 'نمایش همه افزودنی‌ها' : 'Show all add-ons'}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedList.map(addon => (
                <AddonMarketCard
                  key={addon.id}
                  addon={addon}
                  S={S}
                  isFa={isFa}
                  hasAccess={isAdmin || canAccessAddon(currentSub.tier, addon, S)}
                  onSelect={() => handleSelectAddon(addon)}
                  onQuickActivate={event => handleQuickActivate(event, addon)}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {featured.length > 0 && (
            <section className="mb-6">
              <div className="mb-2.5 flex items-end justify-between gap-2 px-0.5">
                <div>
                  <h2 className="flex items-center gap-1.5 text-[14px] font-black text-[var(--label)]">
                    <Icon name="sparkles" size={14} className="text-[#0284C7]" />
                    {isFa ? 'پیشنهاد برای شروع' : 'Start here'}
                  </h2>
                  <p className="mt-0.5 text-[10.5px] text-[var(--label-3)]">
                    {isFa
                      ? 'ماژول‌هایی که سریع‌ترین ارزش را می‌سازند'
                      : 'Modules that pay off fastest'}
                  </p>
                </div>
              </div>

              <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto scrollbar-none -mx-4 px-4 pb-2">
                {featured.map(addon => (
                  <FeaturedAddonCard
                    key={addon.id}
                    addon={addon}
                    isFa={isFa}
                    onOpen={() => handleSelectAddon(addon)}
                  />
                ))}
              </div>
            </section>
          )}

          {isDefaultView && activeAddonsList.length > 0 && (
            <section className="mb-6">
              <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
                <h2 className="flex min-w-0 items-center gap-1.5 text-[13px] font-black text-[var(--label)]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate">
                    {isFa
                      ? `فعال روی حساب تو (${toPersianDigits(activeAddonsList.length)})`
                      : `Active on your account (${toPersianDigits(activeAddonsList.length)})`}
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => setStatusFilter('active')}
                  className="shrink-0 whitespace-nowrap text-[10.5px] font-black text-[#0284C7]"
                >
                  {isFa ? 'مدیریت' : 'Manage'}
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
                {activeAddonsList.map(addon => (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => handleSelectAddon(addon)}
                    className="group inline-flex shrink-0 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] px-2.5 py-2 text-start shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                  >
                    <span
                      className="grid h-8 w-8 place-items-center rounded-xl"
                      style={{
                        background: `${addon.colors?.[0] || '#0284C7'}1A`,
                        color: addon.colors?.[0] || '#0284C7',
                      }}
                    >
                      <Icon name={addon.icon || 'sparkles'} size={15} />
                    </span>
                    <span className="min-w-0">
                      <span className="block max-w-[132px] truncate text-[11.5px] font-black text-[var(--label)]">
                        {isFa ? addon.name : addon.englishName}
                      </span>
                      <span className="mt-0.5 flex items-center gap-0.5 text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400">
                        <Icon name="check" size={9} />
                        {isFa ? 'فعال و متصل' : 'Active'}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="space-y-6">
            {shelves.map(shelf => (
              <section key={shelf.id}>
                <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                      style={{
                        background: `${shelf.group.color || '#0284C7'}18`,
                        color: shelf.group.color || '#0284C7',
                      }}
                    >
                      <Icon name={shelf.group.icon || 'folder'} size={17} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-[14px] font-black leading-tight text-[var(--label)]">
                        {isFa ? shelf.group.label : shelf.group.labelEn}
                      </h2>
                      {isFa && (
                        <p className="truncate text-[10.5px] text-[var(--label-3)]">
                          {shelf.group.blurb}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                    {toPersianDigits(shelf.items.length)} {isFa ? 'افزودنی' : 'add-ons'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {shelf.items.map(addon => (
                    <AddonMarketCard
                      key={addon.id}
                      addon={addon}
                      S={S}
                      isFa={isFa}
                      hasAccess={isAdmin || canAccessAddon(currentSub.tier, addon, S)}
                      onSelect={() => handleSelectAddon(addon)}
                      onQuickActivate={event => handleQuickActivate(event, addon)}
                    />
                  ))}
                </div>
              </section>
            ))}

            {shelves.length === 0 && (
              <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] px-4 py-10 text-center">
                <Icon name="filter" size={22} className="mx-auto mb-2 text-[var(--label-3)]" />
                <p className="m-0 text-[12px] font-bold text-[var(--label-2)]">
                  {isFa ? 'با این فیلترها افزودنی‌ای پیدا نشد.' : 'No add-ons match these filters.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 rounded-xl bg-[#0284C7] px-4 py-2 text-[11.5px] font-black text-white"
                >
                  {isFa ? 'پاک کردن فیلترها' : 'Reset filters'}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <p className="mt-8 text-center text-[11px] leading-relaxed text-[var(--label-3)]">
        <Icon name="shield" size={12} className="me-1 inline text-emerald-500" />
        {isFa
          ? 'هر افزودنی را هر زمان می‌توانی فعال یا خاموش کنی؛ داده‌هایت حفظ می‌شود.'
          : 'Enable or disable any add-on anytime. Your data is preserved.'}
      </p>

      {blockedAddon && (
        <AddonSubscriptionModal
          addon={blockedAddon}
          isOpen={!!blockedAddon}
          isFa={isFa}
          onClose={() => setBlockedAddon(null)}
          onUpgraded={() => setBlockedAddon(null)}
        />
      )}
    </div>
  )
}
