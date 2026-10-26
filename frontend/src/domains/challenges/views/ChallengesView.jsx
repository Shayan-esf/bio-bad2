import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { api } from '../../../lib/api/api.js'
import {
  CHALLENGE_CATEGORIES,
  FALLBACK_CHALLENGES,
  getCategoryMeta,
  formatRemainingDays,
} from '../../../lib/challenges/challenges-model.js'
import ChallengeDetailModal from '../components/ChallengeDetailModal.jsx'
import ChallengeLeaderboardModal from '../components/ChallengeLeaderboardModal.jsx'
import CoachChallengeCreatorModal from '../../trainer/features/challenges/CoachChallengeCreatorModal.jsx'

export default function ChallengesView({ onClose, isSheet = false }) {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)

  const [challenges, setChallenges] = useState(FALLBACK_CHALLENGES)
  const [loading, setLoading] = useState(true)
  const [selectedTab, setSelectedTab] = useState('all') // 'all' | 'coach' | 'public' | 'completed'
  const [selectedCategory, setSelectedCategory] = useState('all') // 'all' | 'streak' | 'weight_loss' | 'workout_count' | 'pr_record'

  // Modals state
  const [activeModalChallenge, setActiveModalChallenge] = useState(null)
  const [leaderboardChallenge, setLeaderboardChallenge] = useState(null)
  const [showCoachCreateModal, setShowCoachCreateModal] = useState(false)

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
      // quiet fallback to local mock
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchChallenges()
  }, [user, coachId])

  // Stats
  const stats = useMemo(() => {
    const active = challenges.filter(c => c.isJoined && !c.myProgress?.completed).length
    const completed = challenges.filter(c => c.myProgress?.completed).length
    const coachCount = challenges.filter(c => c.creatorType === 'coach').length
    return { active, completed, coachCount }
  }, [challenges])

  // Filtered List
  const filteredChallenges = useMemo(() => {
    return challenges.filter(ch => {
      // Tab filter
      if (selectedTab === 'coach' && ch.creatorType !== 'coach') return false
      if (selectedTab === 'public' && ch.creatorType === 'coach') return false
      if (selectedTab === 'completed' && !ch.myProgress?.completed) return false

      // Category filter
      if (selectedCategory !== 'all' && ch.category !== selectedCategory) return false

      return true
    })
  }, [challenges, selectedTab, selectedCategory])

  const isUserCoach = Boolean(user?.admin || user?.coachId || user?.role === 'coach')

  return (
    <div className={`narrow min-h-screen pb-16 pt-2 text-start ${isSheet ? 'px-1' : ''}`} dir="rtl">
      {/* Header */}
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {!isSheet && (
            <button
              onClick={() => nav('/home')}
              className="iconbtn flex-none"
              aria-label="بازگشت"
            >
              <Icon name="chevronRight" size={18} />
            </button>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--label)] flex items-center gap-2">
              <span className="text-2xl">🔥</span>
              چالش‌های فعال و مسابقات ورزشی
            </h1>
            <p className="text-xs text-[var(--label-2)] mt-0.5">
              مسیر پیشرفت، چالش‌های مربی و رقابت با ورزشکاران بیوپاد
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isUserCoach && (
            <button
              onClick={() => setShowCoachCreateModal(true)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-xs transition-all flex items-center gap-1 active:scale-95"
            >
              <Icon name="plus" size={13} />
              <span>چالش مربی</span>
            </button>
          )}
          {isSheet && onClose && (
            <button
              onClick={onClose}
              className="iconbtn flex-none"
              aria-label="بستن"
            >
              <Icon name="xmark" size={18} />
            </button>
          )}
        </div>
      </header>

      {/* KPI Stats Ribbon */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
            {toPersianDigits(stats.active)}
          </span>
          <span className="text-[10.5px] font-bold text-[var(--label-2)] mt-0.5">
            چالش در جریان
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">
            {toPersianDigits(stats.coachCount)}
          </span>
          <span className="text-[10.5px] font-bold text-[var(--label-2)] mt-0.5">
            چالش‌های مربی
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-black text-amber-600 dark:text-amber-400">
            {toPersianDigits(stats.completed)}
          </span>
          <span className="text-[10.5px] font-bold text-[var(--label-2)] mt-0.5">
            تکمیل‌شده
          </span>
        </div>
      </div>

      {/* Top Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[var(--surface-sunken)] border border-[var(--border)] mb-3 overflow-x-auto scrollbar-none">
        {[
          { id: 'all', label: 'همه چالش‌ها' },
          { id: 'coach', label: '⭐ چالش‌های مربی' },
          { id: 'public', label: 'چالش‌های سراسری' },
          { id: 'completed', label: 'تکمیل‌شده' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`flex-1 min-w-[90px] py-1.5 px-2 rounded-xl text-xs font-black transition-all ${
              selectedTab === tab.id
                ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs border border-black/5 dark:border-white/5'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold transition-all border ${
            selectedCategory === 'all'
              ? 'bg-[var(--label)] text-[var(--surface)] border-[var(--label)]'
              : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--border)] hover:border-[var(--label)]'
          }`}
        >
          همه جنس‌ها
        </button>
        {Object.values(CHALLENGE_CATEGORIES).map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 border ${
              selectedCategory === cat.id
                ? `${cat.bgBadge} ${cat.border} ring-1 ring-current`
                : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--border)] hover:border-[var(--label)]'
            }`}
          >
            <Icon name={cat.icon} size={12} />
            <span>{cat.labelFa}</span>
          </button>
        ))}
      </div>

      {/* Challenges List */}
      <div className="space-y-3.5">
        {loading && challenges.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--label-2)]">
            در حال دریافت چالش‌ها...
          </div>
        ) : filteredChallenges.length === 0 ? (
          <div className="py-12 text-center rounded-2xl bg-[var(--surface-sunken)]/60 border border-[var(--border)]">
            <p className="text-xs font-bold text-[var(--label-2)]">
              چالشی در این دسته‌بندی یافت نشد.
            </p>
          </div>
        ) : (
          filteredChallenges.map(ch => {
            const meta = getCategoryMeta(ch.category)
            const isCoach = ch.creatorType === 'coach'
            const isJoined = ch.isJoined || Boolean(ch.myProgress)
            const myProg = ch.myProgress || { progressPct: 0, currentVal: 0 }

            return (
              <motion.div
                key={ch.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`overflow-hidden rounded-[24px] p-4 sm:p-5 bg-gradient-to-br ${meta.gradient} bg-[var(--surface)] border ${
                  isCoach ? 'border-indigo-500/40 dark:border-indigo-400/40 shadow-xs' : meta.border
                } transition-all hover:border-[var(--label-2)]/40`}
              >
                {/* Card Top Row: Creator Badge & Type */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isCoach ? (
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                        <Icon name="whistle" size={11} />
                        <span>چالش مربی</span>
                        {ch.coachName && <span className="opacity-80">({ch.coachName})</span>}
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                        <Icon name="trophy" size={11} />
                        <span>چالش سراسری</span>
                      </div>
                    )}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${meta.bgBadge}`}>
                      {meta.labelFa}
                    </span>
                  </div>

                  <span className="text-[10.5px] font-medium text-[var(--label-2)] shrink-0 flex items-center gap-1">
                    <Icon name="clock" size={11} />
                    {formatRemainingDays(ch.endDate)}
                  </span>
                </div>

                {/* Card Title & Desc */}
                <h3 className="text-sm sm:text-base font-black text-[var(--label)] mb-1">
                  {ch.title}
                </h3>
                <p className="text-[11.5px] text-[var(--label-2)] line-clamp-2 mb-3">
                  {ch.description}
                </p>

                {/* Progress bar (if joined) or Join prompt */}
                {isJoined ? (
                  <div className="mb-3.5 p-3 rounded-2xl bg-[var(--surface-sunken)]/80 border border-black/5 dark:border-white/5">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[11px] font-bold text-[var(--label-2)]">
                        پیشرفت: {toPersianDigits(myProg.currentVal || 0)} از {toPersianDigits(ch.targetValue)} {ch.targetUnit}
                      </span>
                      <span className="text-xs font-black text-[var(--accent)]">
                        {toPersianDigits(myProg.progressPct || 0)}٪
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                        style={{ width: `${Math.min(100, myProg.progressPct || 0)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mb-3 flex items-center justify-between text-[11px] text-[var(--label-2)] px-1">
                    <span>
                      هدف چالش: <strong className="text-[var(--label)]">{toPersianDigits(ch.targetValue)}</strong> {ch.targetUnit}
                    </span>
                    <span>
                      جایزه: <strong className="text-amber-500">🏆 {ch.badgeTitle || 'مدال قهرمانی'}</strong>
                    </span>
                  </div>
                )}

                {/* Card Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setLeaderboardChallenge(ch)}
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] hover:bg-[var(--surface-sunken)]/80 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)] flex items-center gap-1 transition-all"
                    >
                      <span>🏆</span>
                      <span>رتبه‌بندی</span>
                    </button>
                    <span className="text-[10.5px] text-[var(--label-2)]">
                      {toPersianDigits(ch.participants?.length || 0)} شرکت‌کننده
                    </span>
                  </div>

                  <button
                    onClick={() => setActiveModalChallenge(ch)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black shadow-xs transition-all active:scale-95 flex items-center gap-1 ${
                      isJoined
                        ? 'bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90'
                        : 'bg-amber-500 text-stone-950 hover:bg-amber-600'
                    }`}
                  >
                    <span>{isJoined ? 'ثبت پیشرفت' : 'مشاهده و عضویت'}</span>
                    <Icon name="chevronLeft" size={12} />
                  </button>
                </div>
              </motion.div>
            )
          })
        )}
      </div>

      {/* Detail & Log Modal */}
      <AnimatePresence>
        {activeModalChallenge && (
          <ChallengeDetailModal
            challenge={activeModalChallenge}
            user={user}
            onClose={() => setActiveModalChallenge(null)}
            onRefresh={fetchChallenges}
          />
        )}
      </AnimatePresence>

      {/* Leaderboard Modal */}
      <AnimatePresence>
        {leaderboardChallenge && (
          <ChallengeLeaderboardModal
            challenge={leaderboardChallenge}
            onClose={() => setLeaderboardChallenge(null)}
          />
        )}
      </AnimatePresence>

      {/* Coach Create Modal */}
      <AnimatePresence>
        {showCoachCreateModal && (
          <CoachChallengeCreatorModal
            onClose={() => setShowCoachCreateModal(false)}
            onCreated={() => {
              setShowCoachCreateModal(false)
              fetchChallenges()
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
