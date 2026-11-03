import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { effectiveLang } from '@shared/lib/i18n/default-lang.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import CoachBrowsePanel from '@domains/coaching/components/CoachBrowsePanel.jsx'
import {
  CoachApplicationModal,
  CoachJoinBannerCta,
} from '@domains/coaching/index.js'
import { COACH_PROMOS } from '@domains/coaching/lib/coach-promos.js'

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
  const [promoIdx, setPromoIdx] = useState(0)
  const [promoPaused, setPromoPaused] = useState(false)
  const promoTouchX = useRef(null)

  useEffect(() => {
    if (promoPaused) return undefined
    const timer = setInterval(() => {
      setPromoIdx(i => (i + 1) % COACH_PROMOS.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [promoPaused])

  const promo = COACH_PROMOS[promoIdx]
  const swipePromo = delta => setPromoIdx(i => (i + delta + COACH_PROMOS.length) % COACH_PROMOS.length)

  const back = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav('/settings', { replace: true })
  }

  return (
    <div className="narrow px-3 py-3 sm:px-0">
      <SubPageHeader title={isFa ? 'مربیان اختصاصی' : 'Dedicated coaches'} backLabel={isFa ? 'تنظیمات' : 'Settings'} onBack={back} />

      {/* Trainer + BioPad slides (auto-rotating, swipe-able, pauses on hover) */}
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
              <div className="text-[9.5px] font-black text-white/75">{isFa ? promo.tagFa : promo.tagEn}</div>
              <div className="text-[13.5px] sm:text-[15px] font-black text-white mt-0.5 truncate">
                {isFa ? promo.titleFa : promo.titleEn}
              </div>
              <p className="text-[10.5px] text-white/85 font-medium m-0 mt-0.5 leading-relaxed line-clamp-2">
                {isFa ? promo.descFa : promo.descEn}
              </p>
            </div>
          </div>
        </div>

        {/* dots only (tap to switch, swipe handled by container) */}
        <div className="absolute bottom-2 left-3 flex items-center justify-start py-2 z-10 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            {COACH_PROMOS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={isFa ? `اسلاید ${toPersianDigits(i + 1)}` : `Slide ${i + 1}`}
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
