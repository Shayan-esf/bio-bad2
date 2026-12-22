import { t } from '@shared/lib/i18n/i18n.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { profileOf, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { formatToman } from '@domains/coaching/lib/format.js'
import { suggestCoach } from '@domains/coaching/lib/coach-match.js'
import SuggestedCoachCard from './SuggestedCoachCard.jsx'
import CoachCatalogCard from './CoachCatalogCard.jsx'
import { DEFAULT_COACHES } from '@data/coaching/default-coaches.js'

export { DEFAULT_COACHES }

const CATEGORIES = [
  { id: 'all', labelFa: 'همه مربیان', labelEn: 'All Coaches' },
  { id: 'crossfit', labelFa: 'کراس‌فیت و هایپرتروفی', labelEn: 'CrossFit & Hypertrophy' },
  { id: 'corrective', labelFa: 'اصلاحی و پیلاتس', labelEn: 'Corrective & Pilates' },
  { id: 'bodybuilding', labelFa: 'فیزیک و بادی‌بیلدینگ', labelEn: 'Bodybuilding' },
]

export default function CoachBrowsePanel({ S, update, toast, close, isFa = true, user = null }) {
  const nav = useNavigate()
  const profile = profileOf(S, user)
  const currentCoachId = profile.dedicatedCoachId || null
  const currentCoachName = profile.dedicatedCoachName || ''

  const [coaches, setCoaches] = useState(DEFAULT_COACHES)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // User pending / active request state
  const [myRequest, setMyRequest] = useState(null)
  const [loadingRequest, setLoadingRequest] = useState(false)
  const [cancelingRequest, setCancelingRequest] = useState(false)

  const loadMyRequest = async () => {
    try {
      setLoadingRequest(true)
      const userId = user?.id || profile?.id || ''
      const res = await api(`/api/coaches/my-request?userId=${encodeURIComponent(userId)}`)
      if (res?.request) {
        setMyRequest(res.request)
        if (res.request.status === 'approved' && currentCoachId !== res.request.coachId) {
          update(s => {
            const next = withProfileUpdated(s, {
              dedicatedCoachId: res.request.coachId,
              dedicatedCoachName: res.request.coachName,
              dedicatedCoachSelectedAt: res.request.reviewedAt || new Date().toISOString(),
            })
            Object.assign(s, next)
          })
        }
      } else {
        setMyRequest(null)
      }
    } catch {
      setMyRequest(null)
    } finally {
      setLoadingRequest(false)
    }
  }

  useEffect(() => {
    let alive = true
    let inFlight = false

    const loadCoaches = async () => {
      if (inFlight) return
      inFlight = true
      try {
        const res = await api('/api/coaches', { cache: 'no-store' })
        if (!alive) return
        if (res?.coaches && Array.isArray(res.coaches) && res.coaches.length > 0) {
          const merged = res.coaches.map(c => {
            const def = DEFAULT_COACHES.find(d => d.id === c.id)
            return {
              ...def,
              ...c,
              photoUrl: publicMediaUrl(c.photoUrl || ''),
              cardPhotoUrl: publicMediaUrl(c.cardPhotoUrl || ''),
              category: c.category || def?.category || 'crossfit',
              sessionPrice: c.sessionPrice || def?.sessionPrice || 350000,
              monthlyPackagePrice: c.monthlyPackagePrice || def?.monthlyPackagePrice || 1200000,
              vipPackagePrice: c.vipPackagePrice || def?.vipPackagePrice || 2400000,
              packages: c.packages || def?.packages || [],
            }
          })
          setCoaches(merged)
        } else {
          setCoaches(DEFAULT_COACHES)
        }
      } catch {
        // Keep the last roster during a temporary connection failure.
      } finally {
        inFlight = false
        if (alive) setLoading(false)
      }
    }

    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') loadCoaches()
    }

    loadCoaches()
    document.addEventListener('visibilitychange', refreshOnReturn)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', refreshOnReturn)
    }
  }, [])

  useEffect(() => {
    loadMyRequest()
  }, [])

  const handleCancelRequest = async () => {
    if (!myRequest?.id) return
    if (!confirm(t("Are you sure you want to cancel this request?"))) return
    setCancelingRequest(true)
    try {
      await api('/api/coaches/cancel-request', {
        method: 'POST',
        body: JSON.stringify({ requestId: myRequest.id }),
      })
      toast?.(t("Coach request was canceled."))
      setMyRequest(null)
      await loadMyRequest()
    } catch (err) {
      toast?.(err?.message || (t("Failed to cancel request")))
    } finally {
      setCancelingRequest(false)
    }
  }

  const handleLeaveCoach = () => {
    if (!confirm(t("Are you sure you want to release your coach?"))) return
    update(s => {
      const next = withProfileUpdated(s, {
        dedicatedCoachId: null,
        dedicatedCoachName: '',
        dedicatedCoachSelectedAt: null,
      })
      Object.assign(s, next)
    })
    toast?.(t("Dedicated coach removed."))
  }

  const handleDismissRejected = async () => {
    if (!myRequest?.id) return
    try {
      await api('/api/coaches/dismiss-request', {
        method: 'POST',
        body: JSON.stringify({ requestId: myRequest.id }),
      })
      setMyRequest(null)
      toast?.(t("You can now select another coach."))
    } catch {
      setMyRequest(null)
    }
  }

  // The card itself is the entry to the coach's profile — a sheet that opened this list
  // (Today's coach card) closes first so the page is not left behind a backdrop.
  const openProfile = (coach) => {
    close?.()
    nav(`/coaches/${encodeURIComponent(coach.id)}`)
  }

  const filteredCoaches = coaches.filter(c => {
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'crossfit' && !c.specialty?.includes('کراس‌فیت') && c.category !== 'crossfit') return false
      if (selectedCategory === 'corrective' && !c.specialty?.includes('اصلاحی') && !c.specialty?.includes('پیلاتس') && c.category !== 'corrective') return false
      if (selectedCategory === 'bodybuilding' && !c.specialty?.includes('فیزیک') && !c.specialty?.includes('هایپرتروفی') && c.category !== 'bodybuilding') return false
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      const matchName = c.name?.toLowerCase().includes(q)
      const matchSpecialty = c.specialty?.toLowerCase().includes(q)
      const matchBio = c.bio?.toLowerCase().includes(q)
      if (!matchName && !matchSpecialty && !matchBio) return false
    }
    return true
  })

  const resetFilters = () => {
    setSelectedCategory('all')
    setSearch('')
  }

  // The one coach worth putting first, derived from the profile answers — skipped once the user
  // already has a coach or a request in review, because those banners say more than a guess.
  const suggestion = suggestCoach(coaches, profile, { isFa })
  const showSuggestion = !loading && Boolean(suggestion) && !currentCoachId && myRequest?.status !== 'pending'

  return (
    <>
      {/* Active Coach Banner */}
      {currentCoachId && (
        <div className="mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex flex-col gap-2.5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-[14px] shrink-0 shadow-xs">
                ✓
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-black text-emerald-800 dark:text-emerald-300 truncate">
                    {isFa ? `مربی اختصاصی شما: ${currentCoachName}` : `Your Coach: ${currentCoachName}`}
                  </span>
                </div>
                <div className="text-[10.5px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                  {isFa
                    ? 'برنامه‌های تمرینی و اصلاح تغذیه شما به صورت هفتگی توسط این مربی ارزیابی می‌شود'
                    : 'Weekly workouts and nutrition reviews managed by this coach'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLeaveCoach}
              className="text-[10.5px] font-black text-red-500 hover:text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/15 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 border border-red-500/20"
            >
              {t("Leave")}
            </button>
          </div>

          <div className="pt-2 border-t border-emerald-500/20 flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                close?.()
                window.location.hash = '#/today'
              }}
              className="flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 font-extrabold text-[10.5px] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Icon name="dumbbell" size={13} />
              <span>{t("View Active Workout")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const activeCoachObj = coaches.find(c => c.id === currentCoachId)
                const phone = activeCoachObj?.phone || '09120000000'
                window.open(`tel:${phone}`, '_blank')
              }}
              className="py-1.5 px-3 rounded-xl bg-[var(--surface-card)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-[10.5px] border border-black/5 dark:border-white/5 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Icon name="chat" size={13} />
              <span>{t("Message Coach")}</span>
            </button>
          </div>
        </div>
      )}

      {/* Rejected Request Alert Banner */}
      {myRequest && myRequest.status === 'rejected' && (
        <div className="mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-rose-500/15 via-red-500/10 to-rose-500/5 border border-rose-500/30 flex flex-col gap-2.5 shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center font-black text-[13px] shrink-0 shadow-xs">
                ✕
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-black text-rose-900 dark:text-rose-200 truncate">
                  {isFa
                    ? `درخواست همکاری با ${myRequest.coachName} تایید نشد`
                    : `Request for ${myRequest.coachName} was not accepted`}
                </div>
                <div className="text-[10.5px] text-rose-800/80 dark:text-rose-300/80 mt-0.5">
                  {t("Reason: ")}
                  <span className="font-semibold text-rose-950 dark:text-rose-100">
                    {myRequest.reviewNote || (t("Coach current capacity full"))}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismissRejected}
              className="text-[10.5px] font-black text-white bg-rose-600 hover:bg-rose-500 px-3 py-1.5 rounded-xl cursor-pointer shrink-0 shadow-xs transition-all"
            >
              {t("Choose Another")}
            </button>
          </div>
        </div>
      )}

      {/* Pending Coach Request Alert Banner */}
      {myRequest && myRequest.status === 'pending' && (
        <div className="mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-500/30 flex flex-col gap-2.5 shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-black text-[13px] shrink-0 shadow-xs">
                ⏳
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-black text-amber-900 dark:text-amber-200 truncate">
                    {isFa ? `درخواست در صف بررسی: ${myRequest.coachName}` : `Pending Request: ${myRequest.coachName}`}
                  </span>
                  <span className="text-[9.5px] font-extrabold px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300">
                    {t("Awaiting Approval")}
                  </span>
                </div>
                <div className="text-[10.5px] text-amber-800/80 dark:text-amber-300/80 mt-0.5 truncate">
                  {isFa
                    ? `${myRequest.packageTitle} — مبلغ: ${formatToman(myRequest.price)} تومان`
                    : `${myRequest.packageTitle} — ${formatToman(myRequest.price)} Toman`}
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={cancelingRequest}
              onClick={handleCancelRequest}
              className="text-[10.5px] font-black text-stone-700 dark:text-stone-300 hover:text-red-500 bg-black/5 dark:bg-white/10 hover:bg-red-500/15 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 disabled:opacity-50"
            >
              {cancelingRequest ? (t("Canceling...")) : (t("Cancel"))}
            </button>
          </div>

          <div className="pt-2 border-t border-amber-500/20 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="flex flex-col items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-emerald-500 text-white font-black flex items-center justify-center text-[9px] shadow-xs">
                ✓
              </div>
              <span className="font-bold text-emerald-800 dark:text-emerald-300">
                {t("1. Submitted")}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 font-black flex items-center justify-center text-[9px] shadow-xs animate-pulse">
                ⏳
              </div>
              <span className="font-black text-amber-900 dark:text-amber-200">
                {t("2. Under Review")}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-stone-200 dark:bg-stone-700 text-stone-500 dark:text-stone-400 font-bold flex items-center justify-center text-[9px]">
                ۳
              </div>
              <span className="text-[var(--label-3)]">
                {t("3. Final Plan")}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Suggested coach — above the search/filter bar, so the first thing a user sees is a face */}
      {showSuggestion && (
        <SuggestedCoachCard
          coach={suggestion.coach}
          matchPct={suggestion.matchPct}
          reasons={suggestion.reasons}
          personalized={suggestion.personalized}
          featured={suggestion.featured}
          isFa={isFa}
          onOpen={openProfile}
        />
      )}

      {/* Search & always-visible category pills */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden p-3 space-y-2.5">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] transition-all focus-within:border-amber-500/50 focus-within:ring-2 focus-within:ring-amber-500/15">
          <Icon name="magnifier" size={16} className="text-[var(--label-3)] shrink-0" />
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t("Coach name, specialty or services…")}
            aria-label={t("Coach name, specialty or services…")}
            className="w-full bg-transparent border-0 outline-none text-xs text-[var(--label)] placeholder:text-[var(--label-3)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t("Clear search")}
              className="text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer p-0.5"
            >
              <Icon name="xmark" size={13} />
            </button>
          )}
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5"
          role="group"
          aria-label={t("Specialty")}
        >
          {CATEGORIES.map(cat => {
            const active = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-amber-500 text-stone-950 border-amber-500 shadow-xs shadow-amber-500/20'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)] hover:border-amber-500/35'
                }`}
              >
                {isFa ? cat.labelFa : cat.labelEn}
              </button>
            )
          })}
        </div>
      </div>

      {/* Result count */}
      {!loading && filteredCoaches.length > 0 && (
        <div className="mt-3 px-1 flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
          <span>
            {t("Showing ")}
            <span className="text-amber-600 dark:text-amber-400 tabular-nums">{toPersianDigits(filteredCoaches.length)}</span>
            {t(" of ")}
            <span className="tabular-nums">{toPersianDigits(coaches.length)}</span>
            {t(" coaches")}
          </span>
          {(selectedCategory !== 'all' || search.trim()) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              {t("Clear filters")}
            </button>
          )}
        </div>
      )}

      {/* Coach cards grid */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {loading ? (
          [0, 1].map(i => (
            <div key={i} className="rounded-[24px] bg-[var(--surface)] border border-[var(--sep)] overflow-hidden animate-pulse">
              <div className="h-48 bg-[var(--surface-3)]" />
              <div className="px-3.5 pt-2.5 pb-3.5 space-y-2.5">
                <div className="h-3 rounded-lg bg-[var(--surface-3)] w-2/3" />
                <div className="h-2.5 rounded-lg bg-[var(--surface-3)] w-1/2" />
                <div className="flex items-stretch gap-2 pt-1">
                  <div className="h-11 flex-1 rounded-2xl bg-[var(--surface-3)]" />
                  <div className="h-11 w-[86px] rounded-2xl bg-[var(--surface-3)]" />
                </div>
              </div>
            </div>
          ))
        ) : filteredCoaches.length === 0 ? (
          <div className="sm:col-span-2 p-8 sm:p-10 text-center rounded-3xl bg-[var(--surface)] border border-[var(--sep)]">
            <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto mb-3">
              <Icon name="magnifier" size={22} />
            </div>
            <div className="text-xs font-black text-[var(--label)]">
              {t("No coaches matched your search")}
            </div>
            <div className="text-[11px] text-[var(--label-3)] mt-1 font-medium">
              {t("Change the filters or clear the search")}
            </div>
            {(selectedCategory !== 'all' || search.trim()) && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-[11.5px] font-black cursor-pointer transition-colors"
              >
                {t("Clear filters")}
              </button>
            )}
          </div>
        ) : (
          filteredCoaches.map(coach => (
            <CoachCatalogCard
              key={coach.id}
              coach={coach}
              isCurrent={currentCoachId === coach.id}
              hasPendingHere={Boolean(myRequest && myRequest.status === 'pending' && myRequest.coachId === coach.id)}
              isFa={isFa}
              onOpen={openProfile}
            />
          ))
        )}
      </div>

      {/* Trust strip */}
      {!loading && filteredCoaches.length > 0 && (
        <div className="mt-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-[var(--surface-2)] to-orange-500/8 border border-amber-500/20 px-4 py-3 flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Icon name="shieldCheck" size={15} />
          </span>
          <p className="text-[10.5px] text-[var(--label-2)] font-medium m-0 leading-relaxed">
            {isFa
              ? 'همه‌ی مربیان فهرست‌شده دارای مدرک رسمی فدراسیون هستند و برنامه، رژیم و پایش هفتگی را زیر نظر بیوپاد ارائه می‌کنند.'
              : 'Every listed coach holds a federation certificate and delivers plans, nutrition and weekly reviews through BioPad.'}
          </p>
        </div>
      )}

      {loadingRequest && (
        <span className="sr-only">{t("Checking your request")}</span>
      )}
    </>
  )
}
