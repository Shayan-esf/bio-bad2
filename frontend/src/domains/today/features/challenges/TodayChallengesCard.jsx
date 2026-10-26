import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { api } from '../../../../lib/api/api.js'
import {
  FALLBACK_CHALLENGES,
  getCategoryMeta,
  formatRemainingDays,
} from '../../../../lib/challenges/challenges-model.js'
import ChallengeDetailModal from '../../../challenges/components/ChallengeDetailModal.jsx'
import { challengesSheet } from '../../../../sheets.jsx'

export default function TodayChallengesCard({ className = '' }) {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)

  const [challenges, setChallenges] = useState(FALLBACK_CHALLENGES)
  const [loading, setLoading] = useState(false)
  const [selectedChallengeForLog, setSelectedChallengeForLog] = useState(null)
  const [activeIdx, setActiveIdx] = useState(0)

  const coachId = S?.profile?.dedicatedCoachId || user?.dedicatedCoachId

  const fetchChallenges = async () => {
    try {
      setLoading(true)
      const userId = user?.id || 'guest'
      const query = coachId ? `?userId=${userId}&coachId=${coachId}` : `?userId=${userId}`
      const res = await api(`/api/challenges${query}`)
      if (res?.challenges && Array.isArray(res.challenges)) {
        setChallenges(res.challenges)
      }
    } catch {
      // quiet fallback
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchChallenges()
  }, [user, coachId])

  // Get active joined challenges, prioritize coach challenges
  const activeChallenges = useMemo(() => {
    const list = challenges.filter(c => c.isJoined || Boolean(c.myProgress))
    if (list.length === 0) return challenges.slice(0, 2) // show first 2 as recommendation if none joined
    return list.sort((a, b) => (b.creatorType === 'coach' ? 1 : 0) - (a.creatorType === 'coach' ? 1 : 0))
  }, [challenges])

  const curCh = activeChallenges[activeIdx] || activeChallenges[0] || null

  const openFullView = () => {
    if (typeof challengesSheet === 'function') {
      challengesSheet()
    } else {
      nav('/challenges')
    }
  }

  if (!curCh) return null

  const meta = getCategoryMeta(curCh.category)
  const isCoach = curCh.creatorType === 'coach'
  const myProg = curCh.myProgress || { progressPct: 0, currentVal: 0 }
  const isJoined = curCh.isJoined || Boolean(curCh.myProgress)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`relative overflow-hidden rounded-[26px] p-4 sm:p-5 bg-gradient-to-br from-indigo-500/[0.08] via-[var(--surface)] to-purple-500/[0.04] dark:from-indigo-950/20 dark:via-[var(--surface)] dark:to-purple-950/10 border border-indigo-500/20 dark:border-indigo-400/20 shadow-xs mb-4 text-start ${className}`}
      dir="rtl"
    >
      {/* Soft Ambient Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 dark:bg-indigo-400/5 rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />

      {/* Card Header Row */}
      <div className="flex items-center justify-between gap-3 mb-3 relative z-10">
        <div className="flex items-center gap-2.5">
          <CardIcon name="trophy" tone="indigo" size="sm" />
          <div>
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] leading-none flex items-center gap-1.5">
              <span>چالش‌های ورزشی فعال</span>
              {activeChallenges.length > 1 && (
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  {toPersianDigits(activeChallenges.length)}
                </span>
              )}
            </h3>
            <p className="text-[10.5px] font-medium text-[var(--label-2)] mt-1 leading-none">
              {isCoach
                ? `چالش تحت نظارت ${curCh.coachName || 'مربی'}`
                : 'رقابت سراسری جامعه ورزشکاران بیوپاد'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openFullView}
          className="px-2.5 py-1 rounded-xl text-[11px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all flex items-center gap-1 active:scale-95"
        >
          <span>مشاهده همه</span>
          <Icon name="chevronLeft" size={11} />
        </button>
      </div>

      {/* Main Focus Challenge Card */}
      <div
        className={`p-3.5 rounded-2xl bg-[var(--surface-sunken)]/80 border ${
          isCoach ? 'border-indigo-500/30' : 'border-black/5 dark:border-white/5'
        } relative z-10 transition-all`}
      >
        {/* Top Badges & Countdown */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Coach Challenge Badge */}
            {isCoach ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                <Icon name="whistle" size={11} />
                <span>چالش مربی</span>
                {curCh.coachName && <span className="opacity-90">({curCh.coachName})</span>}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                <Icon name="trophy" size={11} />
                <span>چالش سراسری</span>
              </span>
            )}

            <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${meta.bgBadge}`}>
              {meta.labelFa}
            </span>
          </div>

          <span className="text-[10px] font-medium text-[var(--label-2)] flex items-center gap-1 shrink-0">
            <Icon name="clock" size={11} />
            {formatRemainingDays(curCh.endDate)}
          </span>
        </div>

        {/* Title */}
        <h4 className="text-xs sm:text-[13px] font-black text-[var(--label)] leading-snug mb-1 line-clamp-1">
          {curCh.title}
        </h4>

        {/* Progress & Target Section */}
        {isJoined ? (
          <div className="mt-2.5">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-bold text-[var(--label-2)]">
                پیشرفت شما: <strong className="text-[var(--label)]">{toPersianDigits(myProg.currentVal || 0)}</strong> از {toPersianDigits(curCh.targetValue)} {curCh.targetUnit}
              </span>
              <span className="font-black text-xs text-[var(--accent)]">
                {toPersianDigits(myProg.progressPct || 0)}٪
              </span>
            </div>
            <div className="h-2 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden p-0.2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 transition-all duration-500"
                style={{ width: `${Math.min(100, myProg.progressPct || 0)}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="mt-2 text-[11px] text-[var(--label-2)] flex items-center justify-between">
            <span>
              هدف: <strong className="text-[var(--label)]">{toPersianDigits(curCh.targetValue)}</strong> {curCh.targetUnit}
            </span>
            <span className="text-amber-500 font-bold">
              🏆 {curCh.badgeTitle || 'مدال افتخار'}
            </span>
          </div>
        )}

        {/* Footer Actions on Card */}
        <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-black/5 dark:border-white/5">
          {/* Dot Pagination if multiple */}
          {activeChallenges.length > 1 ? (
            <div className="flex items-center gap-1">
              {activeChallenges.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    activeIdx === i ? 'w-4 bg-[var(--accent)]' : 'w-1.5 bg-black/15 dark:bg-white/20'
                  }`}
                  aria-label={`چالش ${i + 1}`}
                />
              ))}
            </div>
          ) : (
            <span className="text-[10px] text-[var(--label-2)]">
              {toPersianDigits(curCh.participants?.length || 0)} نفر در حال رقابت
            </span>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedChallengeForLog(curCh)}
              className="px-3 py-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-[11px] font-black shadow-xs transition-all active:scale-95 flex items-center gap-1"
            >
              <span>{isJoined ? 'ثبت پیشرفت' : 'پیوستن به چالش'}</span>
              <Icon name="chevronLeft" size={11} />
            </button>
          </div>
        </div>
      </div>

      {/* Log / Detail Modal */}
      <AnimatePresence>
        {selectedChallengeForLog && (
          <ChallengeDetailModal
            challenge={selectedChallengeForLog}
            user={user}
            onClose={() => setSelectedChallengeForLog(null)}
            onRefresh={fetchChallenges}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
