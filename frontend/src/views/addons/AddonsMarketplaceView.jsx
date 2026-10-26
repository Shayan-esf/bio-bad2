import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import Icon from '../../components/ui/Icon.jsx'
import ComingSoon3dSvg from '../../components/ui/ComingSoon3dSvg.jsx'
import {
  BIOPOD_ADDONS,
  ADDON_ACCESS,
  ADDON_NEEDS,
  ADDON_GROUPS,
  recommendedAddons,
} from '../../lib/addons/addons-data.js'
import {
  addonStatusOf,
  isAddonActive,
  activateAddon,
  activeAddonsCount,
  ADDON_STATUS,
} from '../../lib/addons/addon-store.js'
import { isLocalhost } from '../../lib/app/dev-auth.js'

// Add-ons that have functional active engines and routes in the current release
const LIVE_ADDON_IDS = new Set([
  'readiness_recovery',
  'sleep_recovery',
  'water_hydration',
  'caffeine_window',
  'protein_nutrition',
])

export default function AddonsMarketplaceView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const user = useStore(s => s.user)
  const isAdmin = Boolean(user?.admin || isLocalhost())

  const allAddons = useMemo(() => {
    return BIOPOD_ADDONS.filter(a => isAdmin || a.id !== 'readiness_recovery')
  }, [isAdmin])

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // 'all' | 'free' | 'paid' | 'phone' | 'band'

  const activeCount = useMemo(() => activeAddonsCount(S), [S])
  const freeCount = useMemo(
    () => allAddons.filter(a => a.access === 'free').length,
    [allAddons]
  )
  const totalCount = allAddons.length

  const recommended = useMemo(() => {
    return recommendedAddons().filter(a => isAdmin || a.id !== 'readiness_recovery')
  }, [isAdmin])

  // Open Coming Soon Modal for unreleased modules
  const handleOpenComingSoon = addon => {
    openSheet(close => (
      <ComingSoonSheet
        addon={addon}
        close={close}
        isFa={isFa}
        toast={toast}
      />
    ))
  }

  // Click on Addon card
  const handleSelectAddon = addon => {
    const isActive = isAddonActive(S, addon.id)
    if (LIVE_ADDON_IDS.has(addon.id) || addon.route || isActive) {
      nav(`/addons/${addon.id}`)
      return
    }
    handleOpenComingSoon(addon)
  }

  // Quick Activation Handler
  const handleQuickActivate = (e, addon) => {
    e.stopPropagation()
    const isActive = isAddonActive(S, addon.id)
    if (!LIVE_ADDON_IDS.has(addon.id) && !addon.route && !isActive) {
      handleOpenComingSoon(addon)
      return
    }
    const current = addonStatusOf(S, addon.id)
    if (current === ADDON_STATUS.active) {
      nav(`/addons/${addon.id}`)
      return
    }
    activateAddon(update, addon.id, toast, isFa)
  }

  // Search Results
  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return allAddons.filter(a =>
      a.name.toLowerCase().includes(q) ||
      a.englishName.toLowerCase().includes(q) ||
      a.tagline.toLowerCase().includes(q)
    )
  }, [search, allAddons])

  const isSearching = search.trim().length > 0

  // Filter Matcher
  const filterMatches = addon => {
    if (filter === 'free') return addon.access === 'free'
    if (filter === 'paid') return addon.access !== 'free'
    if (filter === 'phone') return addon.needs === 'phone'
    if (filter === 'band') return addon.needs !== 'phone'
    return true
  }

  return (
    <div className="narrow pb-20">
      {/* 1. Header Bar */}
      <header className="mb-4 mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav(-1)}
            className="iconbtn"
            title={isFa ? 'بازگشت' : 'Back'}
            aria-label="Back"
          >
            <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} />
          </button>
          <div>
            <h1 className="text-[20px] font-extrabold tracking-tight text-[var(--label)] min-[420px]:text-[24px]">
              {isFa ? 'افزودنی‌های ویژه' : 'Special Add-ons & Market'}
            </h1>
            <p className="text-[12px] text-[var(--label-2)]">
              {isFa
                ? 'قابلیت‌های ماژولار و توسعه‌پذیر بیوپاد'
                : 'Modular capabilities & enhancements'}
            </p>
          </div>
        </div>
      </header>

      {/* 2. Hero Market Intro Card (BioPad Ocean Cyan Glow) */}
      <div
        className="relative overflow-hidden rounded-3xl p-5 mb-5 shadow-sm border border-black/5 dark:border-white/5"
        style={{
          background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.85) 0%, rgba(240, 249, 255, 0.7) 50%, rgba(254, 243, 199, 0.4) 100%)',
        }}
      >
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2.5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
              style={{ background: '#0284C7', color: '#FFFFFF' }}
            >
              <Icon name="sparkles" style={{ fontSize: 22 }} />
            </div>
            <div>
              <h2 className="text-[16px] font-extrabold text-[#0C4A6E] leading-tight">
                {isFa ? 'بیوپاد را به اندازهٔ خودت بساز' : 'Build BioPad to fit your life'}
              </h2>
              <p className="text-[11.5px] text-[#0369A1] mt-0.5 leading-relaxed">
                {isFa
                  ? 'بعضی رایگان، بعضی با اشتراک، و بعضی با یک گجت یا آزمایش.'
                  : 'Some free, some subscription, and some with dedicated hardware.'}
              </p>
            </div>
          </div>

          {/* Intro Stats Panel */}
          <div className="mt-3.5 rounded-2xl bg-white/90 dark:bg-black/50 backdrop-blur-md p-3 flex items-center justify-around border border-white/60 dark:border-white/10 text-center">
            <div className="flex-1">
              <div className="text-[18px] font-black text-[#0284C7]">
                {toPersianDigits(totalCount)}
              </div>
              <div className="text-[10px] font-semibold text-[var(--label-2)] mt-0.5">
                {isFa ? 'کل افزودنی‌ها' : 'Total Add-ons'}
              </div>
            </div>
            <div className="w-[1px] h-7 bg-[var(--sep)] opacity-60" />
            <div className="flex-1">
              <div className="text-[18px] font-black text-[#10B981]">
                {toPersianDigits(freeCount)}
              </div>
              <div className="text-[10px] font-semibold text-[var(--label-2)] mt-0.5">
                {isFa ? 'رایگان' : 'Free'}
              </div>
            </div>
            <div className="w-[1px] h-7 bg-[var(--sep)] opacity-60" />
            <div className="flex-1">
              <div className="text-[18px] font-black text-[#0284C7]">
                {toPersianDigits(activeCount)}
              </div>
              <div className="text-[10px] font-semibold text-[var(--label-2)] mt-0.5">
                {isFa ? 'فعال روی حسابت' : 'Active'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Search Bar */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none text-[var(--label-3)]">
          <Icon name="search" style={{ fontSize: 16 }} />
        </div>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={
            isFa
              ? 'جست‌وجوی افزودنی (کافئین، آب، پروتئین، خواب...)'
              : 'Search add-ons (caffeine, water, protein, sleep...)'
          }
          className="w-full h-11 ps-10 pe-9 rounded-2xl bg-[var(--surface-2)] text-[13px] text-[var(--label)] placeholder:text-[var(--label-3)] border border-black/5 dark:border-white/5 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/30 transition-all"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="absolute inset-y-0 end-0 flex items-center pe-3 text-[var(--label-3)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        )}
      </div>

      {/* 4. Search Results Shelf OR Main Marketplace Content */}
      {isSearching ? (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <Icon name="search" style={{ fontSize: 15, color: '#0284C7' }} />
              <h3 className="text-[14px] font-bold text-[var(--label)]">
                {searchResults.length === 0
                  ? (isFa ? 'چیزی پیدا نشد' : 'No results found')
                  : (isFa ? `نتایج جست‌وجو برای «${search}»` : `Results for "${search}"`)}
              </h3>
            </div>
            {searchResults.length > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)]">
                {toPersianDigits(searchResults.length)}
              </span>
            )}
          </div>

          {searchResults.length === 0 ? (
            <div className="rounded-2xl bg-[var(--surface-2)] p-6 text-center text-[12px] text-[var(--label-2)]">
              {isFa
                ? 'نام فارسی، انگلیسی و توضیحات افزونه‌ها بررسی شد اما موردی یافت نشد.'
                : 'No matching add-ons found for your query.'}
            </div>
          ) : (
            <div className="space-y-3">
              {searchResults.map(addon => (
                <AddonMarketCard
                  key={addon.id}
                  addon={addon}
                  S={S}
                  isFa={isFa}
                  isLive={LIVE_ADDON_IDS.has(addon.id)}
                  onSelect={() => handleSelectAddon(addon)}
                  onQuickActivate={e => handleQuickActivate(e, addon)}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* 5. Recommended For You Carousel */}
          {recommended.length > 0 && (
            <section className="mb-6">
              <div className="flex items-center justify-between mb-2.5 px-1">
                <div className="flex items-center gap-2">
                  <Icon name="sparkles" style={{ fontSize: 15, color: '#0284C7' }} />
                  <h3 className="text-[14px] font-extrabold text-[var(--label)]">
                    {isFa ? 'توصیه‌شده برای شما' : 'Recommended for You'}
                  </h3>
                </div>
                <span className="text-[11px] text-[var(--label-3)]">
                  {isFa ? 'بر مبنای داده‌های تمرین' : 'Based on your data'}
                </span>
              </div>

              {/* Horizontal Scroll Shelf */}
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-none snap-x">
                {recommended.map(addon => (
                  <div
                    key={addon.id}
                    onClick={() => handleSelectAddon(addon)}
                    className="w-[260px] flex-none snap-start rounded-2xl p-4 bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm hover:border-[#0284C7]/40 transition-all cursor-pointer flex flex-col justify-between"
                    style={{
                      background: `linear-gradient(145deg, var(--surface-card) 0%, ${addon.colors[0]}0D 100%)`,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            background: `${addon.colors[0]}1F`,
                            color: addon.colors[0],
                          }}
                        >
                          <Icon name={addon.icon || 'sparkles'} style={{ fontSize: 18 }} />
                        </div>
                        {addon.badge && (
                          <span
                            className="text-[10px] font-extrabold px-2 py-0.5 rounded-md"
                            style={{
                              background: `${addon.colors[0]}1A`,
                              color: addon.colors[0],
                            }}
                          >
                            {addon.badge}
                          </span>
                        )}
                      </div>

                      <h4 className="text-[14px] font-black text-[var(--label)] line-clamp-1">
                        {isFa ? addon.name : addon.englishName}
                      </h4>
                      <p className="text-[11px] text-[var(--label-2)] mt-1 line-clamp-2 leading-relaxed">
                        {addon.tagline}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[var(--sep)] flex items-center justify-between">
                      <span className="text-[10px] text-[var(--label-3)] font-medium line-clamp-1">
                        {addon.recommendedBecause || (isFa ? 'پیشنهاد هوشمند' : 'Smart pick')}
                      </span>
                      <Icon
                        name={isFa ? 'chevronLeft' : 'chevronRight'}
                        style={{ fontSize: 12, color: addon.colors[0] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 6. Filter Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none -mx-4 px-4">
            {[
              { id: 'all', label: isFa ? 'همه' : 'All' },
              { id: 'free', label: isFa ? 'رایگان' : 'Free' },
              { id: 'paid', label: isFa ? 'اشتراکی' : 'Subscription' },
              { id: 'phone', label: isFa ? 'فقط گوشی' : 'Phone only' },
              { id: 'band', label: isFa ? 'نیازمند پایشگر' : 'Requires Band' },
            ].map(tab => {
              const active = filter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-[12px] font-bold shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* 7. Categorized Shelves */}
          <div className="space-y-6">
            {Object.keys(ADDON_GROUPS).map(groupId => {
              const group = ADDON_GROUPS[groupId]
              const items = allAddons.filter(
                a => a.group === groupId && filterMatches(a)
              )

              if (items.length === 0) return null

              return (
                <section key={groupId}>
                  {/* Shelf Header */}
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-[var(--surface-2)] flex items-center justify-center text-[#0284C7]">
                        <Icon name={group.icon || 'folder'} style={{ fontSize: 13 }} />
                      </div>
                      <div>
                        <h3 className="text-[14px] font-extrabold text-[var(--label)] leading-tight">
                          {isFa ? group.label : group.label}
                        </h3>
                        <p className="text-[11px] text-[var(--label-3)]">
                          {isFa ? group.blurb : group.blurb}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)]">
                      {toPersianDigits(items.length)}
                    </span>
                  </div>

                  {/* Shelf Items */}
                  <div className="space-y-3">
                    {items.map(addon => (
                      <AddonMarketCard
                        key={addon.id}
                        addon={addon}
                        S={S}
                        isFa={isFa}
                        isLive={LIVE_ADDON_IDS.has(addon.id)}
                        onSelect={() => handleSelectAddon(addon)}
                        onQuickActivate={e => handleQuickActivate(e, addon)}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>

          {/* 8. Reassurance Bottom Note */}
          <div className="mt-8 rounded-2xl bg-[var(--surface-2)] p-4 text-center border border-black/5 dark:border-white/5">
            <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed">
              <Icon name="shield" style={{ fontSize: 13, display: 'inline', marginInlineEnd: 6, color: '#10B981' }} />
              {isFa
                ? 'افزودنی‌ها را هر زمان می‌توانی روشن یا خاموش کنی؛ داده‌های ثبت‌شده با خاموش کردن پاک نمی‌شوند.'
                : 'You can enable or disable add-ons anytime. Logged data is never lost when disabled.'}
            </p>
          </div>
        </>
      )}
    </div>
  )
}

/**
 * Individual Add-on Card in the Shelf
 */
function AddonMarketCard({ addon, S, isFa, isLive, onSelect, onQuickActivate }) {
  const status = addonStatusOf(S, addon.id)
  const isActive = status === ADDON_STATUS.active
  const isDisabled = status === ADDON_STATUS.disabled
  const accessMeta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
  const needsMeta = ADDON_NEEDS[addon.needs] || ADDON_NEEDS.phone

  return (
    <div
      onClick={onSelect}
      className="rounded-2xl p-4 bg-[var(--surface-card)] border border-black/5 dark:border-white/5 hover:border-[#0284C7]/30 transition-all cursor-pointer shadow-sm relative overflow-hidden"
      style={{
        borderInlineStart: `4px solid ${addon.colors[0]}`,
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: `${addon.colors[0]}1F`,
              color: addon.colors[0],
            }}
          >
            <Icon name={addon.icon || 'sparkles'} style={{ fontSize: 20 }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-[14.5px] font-extrabold text-[var(--label)] truncate">
                {isFa ? addon.name : addon.englishName}
              </h4>
              {addon.badge && (
                <span
                  className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md shrink-0"
                  style={{
                    background: `${addon.colors[0]}18`,
                    color: addon.colors[0],
                  }}
                >
                  {addon.badge}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[var(--label-3)] truncate mt-0.5 font-medium">
              {addon.englishName}
            </div>
          </div>
        </div>

        {/* State / Quick Action Button */}
        <button
          type="button"
          onClick={onQuickActivate}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
            isActive
              ? 'bg-[#10B981]/15 text-[#059669] border border-[#10B981]/30'
              : isDisabled
              ? 'bg-[var(--surface-3)] text-[var(--label-2)] border border-[var(--sep)]'
              : !isLive
              ? 'bg-[#0284C7]/15 text-[#0284C7] border border-[#0284C7]/30 hover:bg-[#0284C7]/25'
              : 'bg-[#0284C7] text-white hover:bg-[#0369A1] shadow-sm'
          }`}
        >
          {isActive ? (
            <>
              <Icon name="check" style={{ fontSize: 11 }} />
              <span>{isFa ? 'فعال است' : 'Active'}</span>
            </>
          ) : isDisabled ? (
            <span>{isFa ? 'غیرفعال' : 'Disabled'}</span>
          ) : !isLive ? (
            <span>{isFa ? 'به‌زودی' : 'Coming Soon'}</span>
          ) : (
            <span>{isFa ? accessMeta.action : accessMeta.action}</span>
          )}
        </button>
      </div>

      <p className="text-[12px] text-[var(--label-2)] leading-relaxed mb-3">
        {addon.tagline}
      </p>

      {/* Meta Chips Row */}
      <div className="flex items-center gap-2 flex-wrap text-[10.5px]">
        {/* Access Chip */}
        <span
          className="px-2 py-0.5 rounded-md font-bold flex items-center gap-1"
          style={{
            background: accessMeta.bg,
            color: accessMeta.color,
            border: `1px solid ${accessMeta.border}`,
          }}
        >
          <Icon name={accessMeta.icon} style={{ fontSize: 10 }} />
          <span>{isFa ? accessMeta.label : accessMeta.labelEn}</span>
        </span>

        {/* Needs Chip */}
        <span className="px-2 py-0.5 rounded-md font-semibold bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)] flex items-center gap-1">
          <Icon name={needsMeta.icon} style={{ fontSize: 10 }} />
          <span>{isFa ? needsMeta.label : needsMeta.labelEn}</span>
        </span>

        {/* Social Proof Indicator */}
        <span className="ms-auto text-[10.5px] text-[var(--label-3)] font-medium">
          {toPersianDigits(addon.installs)} {isFa ? 'نصب' : 'installs'} • ★ {toPersianDigits(addon.rating)}
        </span>
      </div>
    </div>
  )
}

/**
 * 3D "Coming Soon" Modal Sheet for Unreleased Addons
 */
function ComingSoonSheet({ addon, close, isFa, toast }) {
  const [notified, setNotified] = useState(false)

  const handleNotifyMe = () => {
    setNotified(true)
    toast(
      isFa
        ? `اطلاع‌رسانی برای «${addon.name}» فعال شد ✦`
        : `Notification set for ${addon.englishName} ✦`
    )
    setTimeout(() => {
      close()
    }, 900)
  }

  return (
    <div
      className="p-5 pb-6 text-center select-none"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
    >
      {/* 1. 3D Animated Hero Element */}
      <div className="flex justify-center mb-3">
        <ComingSoon3dSvg size={115} />
      </div>

      {/* 2. Top Badge */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0284C7]/15 text-[#0284C7] text-[11.5px] font-black mb-2">
        <Icon name="sparkles" style={{ fontSize: 13 }} />
        <span>{isFa ? 'به‌زودی در آپدیت‌های بعدی فعال می‌شود' : 'Coming Soon in Upcoming Updates'}</span>
      </div>

      {/* 3. Addon Title & Tagline */}
      <h3 className="text-[17px] font-black text-[var(--label)] mb-1">
        {isFa ? addon.name : addon.englishName}
      </h3>
      <p className="text-[12px] text-[var(--label-2)] leading-relaxed max-w-[320px] mx-auto mb-4">
        {addon.tagline}
      </p>

      {/* 4. Planned Capabilities Preview Box */}
      {addon.features && addon.features.length > 0 && (
        <div className="rounded-2xl bg-[var(--surface-2)] p-3 text-start mb-4 border border-[var(--sep)]/60">
          <div className="text-[11px] font-bold text-[var(--label-3)] mb-2 px-1">
            {isFa ? 'قابلیت‌های برنامه‌ریزی‌شده این ماژول:' : 'Planned capabilities in this module:'}
          </div>
          <div className="space-y-1.5">
            {addon.features.slice(0, 3).map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-[12px] text-[var(--label)] px-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] shrink-0" />
                <span className="font-semibold">{f.title}:</span>
                <span className="text-[var(--label-2)] truncate text-[11.5px]">{f.detail}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Actions */}
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleNotifyMe}
          className={`w-full py-3 rounded-2xl text-[13px] font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
            notified
              ? 'bg-[#10B981] text-white'
              : 'bg-[#0284C7] text-white hover:bg-[#0369A1] shadow-md shadow-[#0284C7]/20'
          }`}
        >
          {notified ? (
            <>
              <Icon name="check" style={{ fontSize: 15 }} />
              <span>{isFa ? 'درخواست اطلاع‌رسانی ثبت شد' : 'Notification registered'}</span>
            </>
          ) : (
            <>
              <Icon name="bell" style={{ fontSize: 15 }} />
              <span>{isFa ? 'زمان انتشار به من خبر بده' : 'Notify me when released'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={close}
          className="w-full py-2.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12.5px] font-bold text-[var(--label-2)] transition-all cursor-pointer"
        >
          {isFa ? 'متوجه شدم' : 'Got it'}
        </button>
      </div>
    </div>
  )
}
