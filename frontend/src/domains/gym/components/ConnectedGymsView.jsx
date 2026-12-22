import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { AddEditGymSheet } from './sheets/AddEditGymSheet.jsx'
import GymProfileModal from './GymProfileModal.jsx'
import ConnectedGymCard from './ConnectedGymCard.jsx'
import {
  FALLBACK_COVER, SORTS, mergeHero, mergePromos,
  ratingFilterLabel, feeCompact,
} from '../lib/connected-gyms-data.js'

export default function ConnectedGymsView() {
  const navigate = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const user = useStore(s => s.user)
  const isAdmin = Boolean(user?.admin || isLocalhost())

  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)

  // Search: the field holds the draft; the search button / Enter applies it
  const [searchDraft, setSearchDraft] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')

  // Expanded specialized-filter panel
  const [showFilters, setShowFilters] = useState(false)
  const [cityFilter, setCityFilter] = useState('all')
  const [featureFilter, setFeatureFilter] = useState('all')
  const [minRating, setMinRating] = useState(0)
  const [sortBy, setSortBy] = useState('featured')

  const [promoIdx, setPromoIdx] = useState(0)
  const [promoPaused, setPromoPaused] = useState(false)
  const [selectedGym, setSelectedGym] = useState(null)
  const [hero, setHero] = useState(null)
  const promoTouchX = useRef(null)

  const currentGymName = S?.gymMembership?.gymName || ''

  const loadGyms = async () => {
    try {
      setLoading(true)
      const res = await api('/api/gyms')
      if (res?.gyms && Array.isArray(res.gyms)) {
        setGyms(res.gyms)
      }
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری لیست باشگاه‌های همکار')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGyms()
    api('/api/gyms/hero')
      .then(res => setHero(res?.hero || null))
      .catch(() => {})
  }, [])

  const heroCfg = useMemo(() => mergeHero(hero), [hero])
  const promos = useMemo(() => mergePromos(hero?.promos), [hero])

  // Rotate the promo banner (paused while hovered or during touch)
  useEffect(() => {
    if (promoPaused || promos.length === 0) return undefined
    const timer = setInterval(() => {
      setPromoIdx(i => (i + 1) % promos.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [promoPaused, promos.length])

  // An admin can shorten the slide list while this page is open.
  useEffect(() => {
    setPromoIdx(i => (i < promos.length ? i : 0))
  }, [promos.length])

  const swipePromo = delta => setPromoIdx(i => (i + delta + promos.length) % promos.length)

  const cities = useMemo(
    () => ['all', ...new Set(gyms.map(g => g.city).filter(Boolean))],
    [gyms]
  )

  const featureOptions = useMemo(() => {
    const counts = new Map()
    gyms.forEach(g => (g.features || []).forEach(f => {
      if (f) counts.set(f, (counts.get(f) || 0) + 1)
    }))
    return [...new Set([...counts.keys()])]
      .sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0))
      .slice(0, 10)
  }, [gyms])

  const activeFilterCount =
    (cityFilter !== 'all' ? 1 : 0) +
    (featureFilter !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0)

  const filteredGyms = useMemo(() => {
    return gyms.filter(g => {
      if (cityFilter !== 'all' && g.city !== cityFilter) return false
      if (featureFilter !== 'all' && !(g.features || []).includes(featureFilter)) return false
      if (minRating > 0 && !(Number(g.rating) >= minRating)) return false
      if (appliedQuery.trim()) {
        const q = appliedQuery.toLowerCase()
        const match =
          g.name?.toLowerCase().includes(q) ||
          g.city?.toLowerCase().includes(q) ||
          g.district?.toLowerCase().includes(q) ||
          g.address?.toLowerCase().includes(q) ||
          (g.features && g.features.some(f => f.toLowerCase().includes(q)))
        if (!match) return false
      }
      return true
    }).sort((a, b) => {
      if (sortBy === 'rating') return (Number(b.rating) || 0) - (Number(a.rating) || 0)
      if (sortBy === 'capacity') return (b.hallCapacity || 0) - (a.hallCapacity || 0)
      if (sortBy === 'price') return (a.membershipFeeMonthly || Infinity) - (b.membershipFeeMonthly || Infinity)
      return (Number(b.rating) || 0) - (Number(a.rating) || 0) || (b.currentAttendance || 0) - (a.currentAttendance || 0)
    })
  }, [gyms, cityFilter, featureFilter, minRating, sortBy, appliedQuery])

  const featuredGym = useMemo(() => {
    return [...gyms].sort(
      (a, b) => (b.currentAttendance || 0) + (b.rating || 0) - ((a.currentAttendance || 0) + (a.rating || 0))
    )[0] || null
  }, [gyms])

  const applySearch = () => setAppliedQuery(searchDraft)
  const resetFilters = () => {
    setCityFilter('all')
    setFeatureFilter('all')
    setMinRating(0)
    setSortBy('featured')
    setSearchDraft('')
    setAppliedQuery('')
  }

  const handleSelectGymAsActive = (gym) => {
    update(draft => {
      if (!draft.gymMembership) {
        draft.gymMembership = {}
      }
      draft.gymMembership.gymName = gym.name
      draft.gymMembership.gymId = gym.id
      draft.gymMembership.city = gym.city
      draft.gymMembership.address = gym.address
      draft.gymMembership.phone = gym.phone || gym.mobile
      draft.gymMembership.updatedAt = new Date().toISOString()
    })
    toast(`باشگاه «${gym.name}» به عنوان باشگاه فعال شما انتخاب شد.`)
    setSelectedGym(null)
  }

  const openAddGymSheet = () => {
    openSheet(close => <AddEditGymSheet close={close} onSaved={loadGyms} />)
  }

  const openEditGymSheet = gym => {
    openSheet(close => <AddEditGymSheet initialGym={gym} close={close} onSaved={loadGyms} />)
  }

  const promo = promos[promoIdx] || promos[0]

  return (
    <div className="space-y-4 font-sans text-start pb-10">

      {/* 2. Promo Banner (auto-rotating ad, swipe-able, pauses on hover) */}
      <div
        className="relative rounded-3xl overflow-hidden shadow-md border border-white/10 hover:shadow-lg transition-shadow"
        onMouseEnter={() => setPromoPaused(true)}
        onMouseLeave={() => setPromoPaused(false)}
        onTouchStart={e => { promoTouchX.current = e.touches[0].clientX; setPromoPaused(true) }}
        onTouchEnd={e => {
          if (promoTouchX.current != null) {
            const dx = e.changedTouches[0].clientX - promoTouchX.current
            if (Math.abs(dx) > 40) swipePromo(dx < 0 ? 1 : -1)
          }
          promoTouchX.current = null
          setPromoPaused(false)
        }}
        aria-live="polite"
      >
        <div key={promo.id} className={`bg-gradient-to-br ${promo.grad} p-4 sm:p-5 pb-9 sm:pb-11 relative overflow-hidden animate-in fade-in slide-in-from-bottom-1 duration-300`}>
          {/* dotted texture */}
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.35) 1px, transparent 0)',
              backgroundSize: '14px 14px',
            }}
          />
          <div className="absolute -top-10 -start-10 w-36 h-36 rounded-full bg-white/15 blur-2xl pointer-events-none" />
          <span className="absolute -bottom-6 -end-4 text-white/15 rotate-[-14deg] pointer-events-none">
            <Icon name={promo.icon} size={110} />
          </span>
          <div className="relative z-10 flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0 backdrop-blur-xs">
              <Icon name={promo.icon} size={22} />
            </span>
            <div className="min-w-0 flex-1">
              {promo.tag && (
                <div className="text-[9.5px] font-bold text-white/70 truncate">{promo.tag}</div>
              )}
              <div className="text-[13.5px] sm:text-[15px] font-black text-white mt-1 truncate">{promo.title}</div>
              <p className="text-[10.5px] text-white/80 font-medium m-0 mt-0.5 leading-relaxed line-clamp-2">
                {promo.desc}
              </p>
            </div>
          </div>

          {/* Explicit CTA (admin): opens the register-new-gym sheet */}
          {promo.id === 'partners' && isAdmin && (
            <button
              type="button"
              onClick={e => { e.stopPropagation(); openAddGymSheet() }}
              className="relative z-10 mt-3 w-full py-2 rounded-xl bg-white/20 hover:bg-white/30 border border-white/25 text-white text-[11px] font-black flex items-center justify-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <Icon name="tag" size={13} />
              ثبت باشگاه در شبکه
            </button>
          )}
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={e => { e.stopPropagation(); navigate('/admin?tab=plan_banners&placement=gyms') }}
            className="absolute top-3 end-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/35 hover:bg-black/50 text-white/90 hover:text-white text-[10px] font-bold backdrop-blur-sm transition-all border border-white/20 cursor-pointer"
            title="مدیریت بنرها در پنل ادمین"
          >
            <Icon name="gear" size={11} />
            <span>مدیریت بنرها</span>
          </button>
        )}

        {/* dots only (tap to switch, swipe handled by container) */}
        <div className="absolute bottom-2 left-3 flex items-center justify-start py-2 z-10 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            {promos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`بنر ${toPersianDigits(i + 1)}`}
                onClick={() => setPromoIdx(i)}
                className={`rounded-full transition-all cursor-pointer p-1.5 ${
                  i === promoIdx ? 'bg-white/25' : 'bg-white/15'
                }`}
              >
                <span className={`block rounded-full transition-all ${
                  i === promoIdx ? 'bg-white w-5 h-1.5' : 'bg-white/60 w-2.5 h-2.5'
                }`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Featured Gym (گلچین / منتخب هفته) */}
      {featuredGym && (
        <div>
          <div className="flex items-center justify-between gap-2 mb-2 px-1">
            <span className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
              <Icon name="crown" size={14} className="text-amber-500" />
              باشگاه منتخب این هفته
            </span>
            <span className="text-[10px] text-[var(--label-3)] font-bold">انتخاب سرویس‌گیرندگان بیوپاد</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedGym(featuredGym)}
            className="relative w-full h-52 sm:h-60 rounded-3xl overflow-hidden border border-amber-500/35 hover:border-amber-500/60 shadow-md hover:shadow-xl hover:shadow-amber-500/20 transition-all duration-300 cursor-pointer group text-start"
          >
            <img
              src={publicMediaUrl(featuredGym.coverImage) || FALLBACK_COVER}
              alt={featuredGym.name}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-amber-500/10" />
            <span className="absolute top-3 start-3 inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-500 text-stone-950 shadow-sm">
              <Icon name="starFill" size={10} />
              منتخب
            </span>
            {isAdmin && (
              <span
                role="button"
                tabIndex={0}
                aria-label="ویرایش باشگاه منتخب"
                onClick={e => { e.stopPropagation(); openEditGymSheet(featuredGym) }}
                onKeyDown={e => { if (e.key === 'Enter') { e.stopPropagation(); openEditGymSheet(featuredGym) } }}
                className="absolute top-3 end-3 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center backdrop-blur-md hover:bg-black/65 transition-colors cursor-pointer"
              >
                <Icon name="pencil" size={13} />
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <span className="text-[16px] sm:text-[18px] font-black drop-shadow-sm truncate">{featuredGym.name}</span>
                {featuredGym.rating && (
                  <span className="text-[10.5px] font-black px-2 py-0.5 rounded-full bg-amber-400/90 text-stone-950 tabular-nums">
                    {toPersianDigits(featuredGym.rating)} ★
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2.5 text-[10.5px] font-bold text-white/85 flex-wrap">
                {featuredGym.city && (
                  <span className="flex items-center gap-1">
                    <Icon name="mapPin" size={10} />
                    {featuredGym.city}{featuredGym.district ? ` · ${featuredGym.district}` : ''}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {toPersianDigits(featuredGym.currentAttendance || 0)} نفر حاضر
                </span>
              </div>
              {(featuredGym.features || []).length > 0 && (
                <div className="flex items-center gap-1.5 mt-2 overflow-hidden">
                  {featuredGym.features.slice(0, 3).map(f => (
                    <span key={f} className="text-[9.5px] font-bold px-2 py-0.5 rounded-lg bg-white/15 text-white border border-white/20 backdrop-blur-xs truncate">
                      {f}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </button>
        </div>
      )}

      {/* 4. Specialized Search & Filter Bar */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
        <div className="p-3 flex items-center gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] transition-all focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/15">
            <Icon name="magnifier" size={16} className="text-[var(--label-3)] shrink-0" />
            <input
              type="text"
              value={searchDraft}
              onChange={e => setSearchDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') applySearch() }}
              placeholder="نام باشگاه، شهر، منطقه، امکانات…"
              className="w-full bg-transparent border-0 outline-none text-xs text-[var(--label)] placeholder:text-[var(--label-3)]"
            />
            {searchDraft && (
              <button
                onClick={() => { setSearchDraft(''); setAppliedQuery('') }}
                aria-label="پاک کردن جستجو"
                className="text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="xmark" size={13} />
              </button>
            )}
          </div>

          {/* Expandable filter toggle */}
          <button
            type="button"
            onClick={() => setShowFilters(v => !v)}
            aria-expanded={showFilters}
            className={`relative px-3.5 py-2.5 rounded-xl border transition-all active:scale-95 cursor-pointer shrink-0 ${
              showFilters || activeFilterCount > 0
                ? 'bg-blue-600/12 text-blue-700 dark:text-blue-300 border-blue-500/35'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="filter" size={16} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -end-1.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center">
                {toPersianDigits(activeFilterCount)}
              </span>
            )}
          </button>
        </div>

        {/* Expandable specialized filters */}
        {showFilters && (
          <div className="px-3 pb-3 space-y-3 border-t border-[var(--sep)] pt-3">
            {/* Sort */}
            <div>
              <div className="text-[10.5px] font-black text-[var(--label-3)] mb-1.5">مرتب‌سازی</div>
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                {SORTS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSortBy(s.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                      sortBy === s.id
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* City */}
            {cities.length > 2 && (
              <div>
                <div className="text-[10.5px] font-black text-[var(--label-3)] mb-1.5">شهر</div>
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                  {cities.map(c => (
                    <button
                      key={c}
                      onClick={() => setCityFilter(c)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                        cityFilter === c
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      {c === 'all' ? 'همه شهرها' : c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities (specialty) */}
            {featureOptions.length > 0 && (
              <div>
                <div className="text-[10.5px] font-black text-[var(--label-3)] mb-1.5">امکانات تخصصی</div>
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                  <button
                    onClick={() => setFeatureFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                      featureFilter === 'all'
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    همه امکانات
                  </button>
                  {featureOptions.map(f => (
                    <button
                      key={f}
                      onClick={() => setFeatureFilter(featureFilter === f ? 'all' : f)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                        featureFilter === f
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Minimum rating */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="min-w-0">
                <div className="text-[10.5px] font-black text-[var(--label-3)] mb-1.5">حداقل امتیاز</div>
                <div className="flex items-center gap-1.5">
                  {[0, 4, 4.5].map(r => (
                    <button
                      key={r}
                      onClick={() => setMinRating(r)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer inline-flex items-center gap-1 ${
                        minRating === r
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-transparent'
                      }`}
                    >
                      <Icon name="starFill" size={10} className="text-amber-500" />
                      {ratingFilterLabel(r)}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline shrink-0 cursor-pointer"
              >
                حذف همه فیلترها
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Result count */}
      {!loading && filteredGyms.length > 0 && (
        <div className="px-1 flex items-center justify-between text-[10.5px] font-bold text-[var(--label-3)]">
          <span>
            نمایش <span className="text-blue-600 dark:text-blue-400">{toPersianDigits(filteredGyms.length)}</span> از {toPersianDigits(gyms.length)} مجموعه
          </span>
          {activeFilterCount > 0 && (
            <button
              onClick={resetFilters}
              className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              حذف فیلترها
            </button>
          )}
        </div>
      )}

      {/* 6. Gym Cards (photo-first, no CTA) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="rounded-[26px] bg-[var(--surface)] border border-[var(--sep)] overflow-hidden animate-pulse">
              <div className="relative h-48 bg-[var(--surface-3)]">
                <div className="absolute bottom-3 inset-x-3.5 space-y-1.5">
                  <div className="h-3 rounded-lg bg-[var(--surface-2)] w-2/3" />
                  <div className="h-2.5 rounded-lg bg-[var(--surface-2)] w-1/2" />
                </div>
              </div>
              <div className="px-3.5 pt-2.5 pb-3">
                <div className="flex items-stretch gap-2">
                  <div className="h-11 flex-1 rounded-2xl bg-[var(--surface-3)]" />
                  <div className="h-11 w-[76px] rounded-2xl bg-[var(--surface-3)]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredGyms.length === 0 ? (
        <div className="p-10 text-center rounded-3xl bg-[var(--surface)] border border-[var(--sep)]">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto mb-3">
            <Icon name="magnifier" size={22} />
          </div>
          <div className="text-xs font-black text-[var(--label)]">باشگاهی با این مشخصات پیدا نشد</div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1 font-medium">فیلترها را تغییر بده یا جستجو را پاک کن</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredGyms.map(gym => (
            <ConnectedGymCard
              key={gym.id}
              gym={gym}
              isCurrent={currentGymName === gym.name}
              isAdmin={isAdmin}
              onSelect={() => setSelectedGym(gym)}
              onEdit={() => openEditGymSheet(gym)}
            />
          ))}
        </div>
      )}

      {/* 7. Trust strip */}
      {!loading && filteredGyms.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-br from-blue-500/10 via-[var(--surface-2)] to-indigo-500/8 border border-blue-500/20 px-4 py-3 flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
            <Icon name="shieldCheck" size={15} />
          </span>
          <p className="text-[10.5px] text-[var(--label-2)] font-medium m-0 leading-relaxed">
            همه‌ی مجموعه‌های فهرست‌شده از گیت تردد بیوپاد، کارت عضویت دیجیتال و رزرو آنلاین سانس پشتیبانی می‌کنند.
          </p>
        </div>
      )}

      {/* 8. Gym Profile Sheet / Modal */}
      {selectedGym && (
        <GymProfileModal
          gym={selectedGym}
          isCurrent={currentGymName === selectedGym.name}
          onSelectAsActive={() => handleSelectGymAsActive(selectedGym)}
          onClose={() => setSelectedGym(null)}
        />
      )}
    </div>
  )
}
