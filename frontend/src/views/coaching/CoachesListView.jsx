import { t } from '@shared/lib/i18n/i18n.js'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { effectiveLang } from '@shared/lib/i18n/default-lang.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import CoachBrowsePanel from '@domains/coaching/components/CoachBrowsePanel.jsx'
import {
  CoachApplicationModal,
  CoachJoinBannerCta,
} from '@domains/coaching/index.js'
import { DEFAULT_COACH_PROMOS } from '@domains/coaching/lib/coach-promos.js'
import { BANNER_GRADIENTS, mergeBanners } from '@domains/plan/index.js'

const COACH_BANNERS_CACHE_KEY = 'biopad_banners_cache_coaches'

function readCachedCoachBanners() {
  try {
    const cached = localStorage.getItem(COACH_BANNERS_CACHE_KEY)
    if (cached) return mergeBanners(DEFAULT_COACH_PROMOS, JSON.parse(cached))
  } catch {
    // storage disabled or corrupt
  }
  return DEFAULT_COACH_PROMOS
}

// The dedicated-coach list as its own page, next to the partner-gyms page: a back header, a
// rotating set of BioPad + coach slides, then the catalogue under a suggested coach.
export default function CoachesListView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const config = useStore(s => s.config)
  const toast = useUI(s => s.toast)
  const isFa = effectiveLang(S, config) === 'fa'

  const [showApplyModal, setShowApplyModal] = useState(false)
  const [promoConfig, setPromoConfig] = useState(readCachedCoachBanners)
  const [promoIdx, setPromoIdx] = useState(0)
  const [promoPaused, setPromoPaused] = useState(false)
  const promoTouchX = useRef(null)

  const promoSlides = useMemo(
    () => (promoConfig.slides || []).filter(s => s.active !== false),
    [promoConfig.slides]
  )

  useEffect(() => {
    let unmounted = false
    ;(async () => {
      try {
        const res = await api('/api/plan-banners?placement=coaches')
        if (!unmounted && res?.banners) {
          const merged = mergeBanners(DEFAULT_COACH_PROMOS, res.banners)
          setPromoConfig(merged)
          try {
            localStorage.setItem(COACH_BANNERS_CACHE_KEY, JSON.stringify(merged))
          } catch {
            // storage quota/disabled
          }
        }
      } catch {
        // cached slides or built-in defaults stay in place
      }
    })()
    return () => {
      unmounted = true
    }
  }, [])

  useEffect(() => {
    setPromoIdx(i => (i < promoSlides.length ? i : 0))
  }, [promoSlides.length])

  useEffect(() => {
    if (promoPaused || !promoConfig.autoPlay || promoSlides.length <= 1) return undefined
    const timer = setInterval(() => {
      setPromoIdx(i => (i + 1) % promoSlides.length)
    }, promoConfig.interval || 6500)
    return () => clearInterval(timer)
  }, [promoPaused, promoConfig.autoPlay, promoConfig.interval, promoSlides.length])

  const promo = promoSlides[promoIdx] || promoSlides[0]
  const promoGrad = BANNER_GRADIENTS[promo?.grad] || BANNER_GRADIENTS.amber
  const swipePromo = delta => setPromoIdx(i => (i + delta + promoSlides.length) % promoSlides.length)

  const back = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav('/settings', { replace: true })
  }

  return (
    <div className="narrow px-3 py-3 sm:px-0">
      <PageHeader
        title={t("Dedicated coaches")}
        icon="personCircle"
        iconColor="indigo"
        onBack={back}
        backAriaLabel={t("Settings")}
      />

      {/* Trainer + BioPad slides (auto-rotating, swipe-able, pauses on hover) */}
      {promoConfig.enabled && promo && (
        <div
          className="relative rounded-3xl overflow-hidden shadow-md border border-amber-500/25 mb-4"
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
          aria-roledescription="carousel"
          aria-label={isFa ? 'معرفی مزایای مربی اختصاصی' : 'Coach highlights'}
          aria-live={promoPaused ? 'polite' : 'off'}
        >
          <div key={promo.id} className={`bg-gradient-to-br ${promoGrad.bg} p-4 sm:p-5 pb-9 sm:pb-11 relative overflow-hidden animate-in fade-in slide-in-from-bottom-1 duration-300`}>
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
                <div className="text-[9.5px] font-black text-white/75">{isFa ? promo.tag : (promo.tagEn || promo.tag)}</div>
                <div className="text-[13.5px] sm:text-[15px] font-black text-white mt-0.5 truncate">
                  {isFa ? promo.title : (promo.titleEn || promo.title)}
                </div>
                <p className="text-[10.5px] text-white/85 font-medium m-0 mt-0.5 leading-relaxed line-clamp-2">
                  {isFa ? promo.subtitle : (promo.subtitleEn || promo.subtitle)}
                </p>
              </div>
            </div>
          </div>

          {/* dots only (tap to switch, swipe handled by container) */}
          <div className="absolute bottom-2 start-3 flex items-center justify-start py-1.5 z-10 pointer-events-none">
            <div className="flex items-center gap-1.5 pointer-events-auto">
              {promoSlides.map((p, i) => (
                <button
                  key={p.id || i}
                  type="button"
                  aria-label={isFa ? `اسلاید ${toPersianDigits(i + 1)}` : `Slide ${i + 1}`}
                  aria-current={i === promoIdx ? 'true' : undefined}
                  onClick={() => setPromoIdx(i)}
                  className={`rounded-full transition-all cursor-pointer p-1 ${
                    i === promoIdx ? 'bg-white/25' : 'bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <span className={`block rounded-full transition-all ${
                    i === promoIdx ? 'bg-white w-5 h-1.5' : 'bg-white/60 w-2 h-2'
                  }`} />
                </button>
              ))}
            </div>
          </div>

          {user?.admin && (
            <button
              type="button"
              onClick={() => nav('/admin?tab=plan_banners&placement=coaches')}
              className="absolute top-3 end-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/35 hover:bg-black/50 text-white/90 hover:text-white text-[10px] font-bold backdrop-blur-sm transition-all border border-white/20 cursor-pointer"
              title="مدیریت بنرها در پنل ادمین"
            >
              <Icon name="gear" size={11} />
              <span>مدیریت بنرها</span>
            </button>
          )}
        </div>
      )}

      <CoachBrowsePanel S={S} update={update} toast={toast} user={user} isFa={isFa} />

      <div className="mt-5 mb-2">
        <CoachJoinBannerCta onOpenApply={() => setShowApplyModal(true)} isFa={isFa} />
      </div>

      {showApplyModal && (
        <CoachApplicationModal
          isOpen={showApplyModal}
          onClose={() => setShowApplyModal(false)}
          user={user}
          toast={toast}
        />
      )}
    </div>
  )
}
