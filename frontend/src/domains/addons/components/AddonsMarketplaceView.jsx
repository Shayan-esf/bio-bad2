import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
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
import AddonArtwork from './AddonArtwork.jsx'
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

const GROUP_ARTWORK = {
  health: 'health_vitals_heart',
  nutrition: 'calorie_counter',
  sleep: 'sleep_recovery',
  body: 'body_measurements',
  aiLifestyle: 'ai_coach',
}

function AccessChip({ addon, isFa }) {
  const meta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
  return (
    <span
      className="addon-featured-access inline-flex shrink-0 items-center whitespace-nowrap rounded-lg px-2 py-0.5 text-[10.5px] font-bold"
      style={{ color: meta.color }}
    >
      {isFa ? meta.label : meta.labelEn}
    </span>
  )
}

function FeaturedAddonCard({ addon, isFa, onOpen }) {
  const primary = addon.colors?.[0] || '#0284C7'

  return (
    <button
      type="button"
      onClick={onOpen}
      className="addon-featured-card"
      style={{ '--addon-color': primary }}
    >
      <div className="addon-featured-art">
        <AccessChip addon={addon} isFa={isFa} />
        <AddonArtwork id={addon.id} icon={addon.icon} size={100} loading="eager" />
      </div>
      <div className="addon-featured-copy">
        <h3 className="m-0 text-[14px] font-extrabold leading-snug text-[var(--label)]">
          {isFa ? addon.name : addon.englishName}
        </h3>
        <p className="m-0 mt-1 line-clamp-2 min-h-[36px] text-[11.5px] leading-relaxed text-[var(--label-2)]">
          {addon.tagline}
        </p>
      </div>

      <span className="addon-featured-link">
        {t("View")}
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={11} />
      </span>
    </button>
  )
}

function SectionHeader({ icon, artwork, color = '#0284C7', title, subtitle, trailing }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0" style={{ '--addon-color': color }}>
          <AddonArtwork id={artwork} icon={icon} size={34} />
        </span>
        <div className="min-w-0">
          <h2 className="m-0 text-[15px] font-extrabold leading-tight text-[var(--label)]">
            {title}
          </h2>
          {subtitle && (
            <p className="m-0 mt-0.5 truncate text-[11px] font-medium text-[var(--label-3)]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {trailing}
    </div>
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
              aria-pressed={active}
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
  const presenterMode = useStore(s => s.presenterMode)
  const isAdmin = !presenterMode && Boolean(user?.admin || isLocalhost())
  const currentSub = useMemo(() => effectiveSubscription(S?.subscription), [S?.subscription])
  const [blockedAddon, setBlockedAddon] = useState(null)

  const [search, setSearch] = useState('')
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
    sort !== 'priority',
  ].filter(Boolean).length

  const baseList = useMemo(() => {
    return allAddons.filter(addon => {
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
  }, [allAddons, accessFilter, deviceFilter, statusFilter, S, query])

  const sortedList = useMemo(() => sortAddonsForMarket(baseList, sort), [baseList, sort])

  const shelves = useMemo(() => {
    return ADDON_GROUP_ORDER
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
  }, [baseList, sort])

  const isDefaultView =
    !isSearching &&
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
    <div className="narrow pb-24">
      <PageHeader
        title={t("BioPad Add-ons")}
        icon="grid"
        iconColor="blue"
        onBack={() => nav(-1)}
        backAriaLabel={t("Back")}
      />

      <section className="addon-market-summary">
        <AddonArtwork id="market-overview" icon="grid" size={118} loading="eager" className="addon-summary-art" />
        <div className="addon-summary-copy">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-[26px] font-black leading-none tabular-nums">
                {toPersianDigits(activeCount)}
              </span>
              <span className="text-xs font-semibold text-sky-100">
                {isFa
                  ? `از ${toPersianDigits(totalCount)} ماژول فعال`
                  : `of ${toPersianDigits(totalCount)} modules active`}
              </span>
            </div>
            <span className="whitespace-nowrap rounded-lg bg-white/14 px-2.5 py-1 text-xs font-bold tabular-nums">
              {toPersianDigits(progress)}٪
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15" role="progressbar"
            aria-label={isFa ? 'درصد افزودنی‌های فعال' : 'Percentage of active add-ons'}
            aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-teal-200 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-sky-100">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {isFa
                ? `${toPersianDigits(freeCount)} رایگان`
                : `${toPersianDigits(freeCount)} free`}
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-1.5 rounded-full bg-amber-500" />
              {isFa
                ? `${toPersianDigits(availableCount)} آماده فعال‌سازی`
                : `${toPersianDigits(availableCount)} ready to activate`}
            </span>
          </div>
        </div>
      </section>

      <div className="mb-6 flex items-center gap-2.5">
        <label className="relative block flex-1">
          <Icon
            name="magnifier"
            size={15}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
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
            className="h-11 w-full rounded-2xl border-0 bg-[var(--surface)] ps-10 pe-9 text-xs font-medium text-[var(--label)] shadow-xs outline-hidden transition-shadow placeholder:text-[var(--label-3)] focus:ring-2 focus:ring-sky-500/30"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t("Clear search")}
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
          aria-label={t("Filter and sort")}
          className={`relative grid size-11 shrink-0 place-items-center rounded-2xl shadow-xs transition-colors cursor-pointer ${
            filtersOpen || activeFilterCount > 0
              ? 'bg-sky-500/14 text-sky-700 dark:text-sky-300'
              : 'bg-[var(--surface)] text-[var(--label)] hover:bg-[var(--surface-2)]'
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
        <div className="mb-6 space-y-3.5 rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
          <FilterRow
            label={t("Sort by")}
            options={SORTS}
            value={sort}
            onChange={setSort}
            isFa={isFa}
            columns={3}
          />
          <FilterRow
            label={t("Status")}
            options={STATUS_FILTERS}
            value={statusFilter}
            onChange={setStatusFilter}
            isFa={isFa}
            columns={3}
          />
          <FilterRow
            label={t("Access")}
            options={ACCESS_FILTERS}
            value={accessFilter}
            onChange={setAccessFilter}
            isFa={isFa}
            columns={4}
          />
          <FilterRow
            label={t("Hardware")}
            options={DEVICE_FILTERS}
            value={deviceFilter}
            onChange={setDeviceFilter}
            isFa={isFa}
            columns={3}
          />
          <div className="flex items-center justify-between border-t border-[var(--border)] pt-2.5">
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {toPersianDigits(sortedList.length)} {t("modules")}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[10.5px] font-black text-[#0284C7]"
            >
              <Icon name="arrowPath" size={11} />
              {t("Reset filters")}
            </button>
          </div>
        </div>
      )}

      {isSearching ? (
        <section>
          <div className="mb-3 flex items-center justify-between px-0.5">
            <h2 className="min-w-0 truncate text-[14px] font-black text-[var(--label)]">
              {isFa ? `نتایج «${search.trim()}»` : `Results for "${search.trim()}"`}
            </h2>
            <span className="shrink-0 whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
              {toPersianDigits(sortedList.length)} {t("modules")}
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
                {t("Show all add-ons")}
              </button>
            </div>
          ) : (
            <div className="addon-market-grid">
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
            <section className="mb-7">
              <SectionHeader
                icon="sparkles"
                artwork="market-start"
                color="#0284C7"
                title={t("Start here")}
              />

              <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto scrollbar-none pb-2 pt-0.5">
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
            <section className="mb-7">
              <SectionHeader
                icon="check"
                artwork="market-active"
                color="#10B981"
                title={
                  isFa
                    ? `فعال روی حساب تو (${toPersianDigits(activeAddonsList.length)})`
                    : `Active on your account (${toPersianDigits(activeAddonsList.length)})`
                }
                trailing={
                  <button
                    type="button"
                    onClick={() => setStatusFilter('active')}
                    className="shrink-0 whitespace-nowrap rounded-full bg-sky-500/10 px-3 py-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 transition-colors hover:bg-sky-500/16 cursor-pointer"
                  >
                    {isFa ? 'مدیریت' : t("Manage")}
                  </button>
                }
              />

              <div className="flex gap-2.5 overflow-x-auto scrollbar-none pb-1.5">
                {activeAddonsList.map(addon => (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => handleSelectAddon(addon)}
                    className="addon-active-card"
                    style={{ '--addon-color': addon.colors?.[0] || '#0284C7' }}
                  >
                    <AddonArtwork id={addon.id} icon={addon.icon} size={38} />
                    <span className="max-w-[144px] line-clamp-2 text-xs font-bold text-[var(--label)]">
                      {isFa ? addon.name : addon.englishName}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="space-y-8">
            {shelves.map(shelf => (
              <section key={shelf.id}>
                <SectionHeader
                  icon={shelf.group.icon || 'folder'}
                  artwork={GROUP_ARTWORK[shelf.id]}
                  color={shelf.group.color || '#0284C7'}
                  title={isFa ? shelf.group.label : shelf.group.labelEn}
                  subtitle={isFa ? shelf.group.blurb : undefined}
                  trailing={
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--label-2)] tabular-nums">
                      {toPersianDigits(shelf.items.length)} {t("add-ons")}
                    </span>
                  }
                />

                <div className="addon-market-grid">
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
                  {t("No add-ons match these filters.")}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 rounded-xl bg-[#0284C7] px-4 py-2 text-[11.5px] font-black text-white"
                >
                  {t("Reset filters")}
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
