import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import Icon from '@shared/ui/Icon.jsx'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { Segmented } from '@shared/ui/controls.jsx'
import Heatmap from '@shared/ui/charts/Heatmap.jsx'
import { SATURDAY, todayISO, weekDayOffset, weekStartOf } from '@shared/lib/i18n/format.js'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getMergedProfile, syncProfileFields } from '@shared/lib/profile/profile-sync.js'
import {
  StreakHeroBadge3D,
  StreakMilestoneGrid,
  StreakFreezeRulesCard,
  calculateTargetStreak,
  getStreakMilestoneState,
  computeStreakExtraMetrics,
  streakBadgeAssetUrl,
} from '@domains/today/index.js'
import { computePlannedSessionsPerWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'
import { buildStreakShareCalendar } from '@domains/today/features/streak/streak-milestones.js'
import { ActivityDayModal } from '@domains/stats/index.js'
import {
  MedalShelfCard,
  MedalDetailModal,
  AwardsGalleryModal,
  computeSocialProfileStats,
  deriveSocialHandle,
  medalAssetUrl,
} from '@domains/profile/index.js'
import '@domains/stats/features/activity/activity-heatmap.css'

export default function StreakMilestonesView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const [modalDayKey, setModalDayKey] = useState(null)
  const [selectedMedal, setSelectedMedal] = useState(null)
  const [showAwardsModal, setShowAwardsModal] = useState(false)
  const share = useShareCard()

  const todayIso = todayISO()
  const todayDate = useMemo(() => new Date(`${todayIso}T12:00:00`), [todayIso])

  const plannedPerWeek = useMemo(() => {
    const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
    const wkStart = new Date(todayDate)
    wkStart.setDate(todayDate.getDate() - weekDayOffset(todayDate.getDay(), ws))
    return computePlannedSessionsPerWeek(S, wkStart)
  }, [S, todayDate, isFa])

  const streakData = useMemo(
    () => calculateTargetStreak({ S, today: todayDate, plannedPerWeek }),
    [S, todayDate, plannedPerWeek]
  )

  const extra = useMemo(
    () => computeStreakExtraMetrics(S, { isFa, today: todayDate }),
    [S, isFa, todayDate]
  )

  const milestone = useMemo(
    () => getStreakMilestoneState(streakData.sessionStreak),
    [streakData.sessionStreak]
  )

  const frozenDaysSet = useMemo(
    () => new Set(streakData.frozenDays || []),
    [streakData.frozenDays]
  )

  // Medals & Achievements state (same flow as SocialProfileView)
  const profile = useMemo(() => getMergedProfile(S, user), [S, user])
  const rawProfile = S?.profile || {}
  const handle = useMemo(() => deriveSocialHandle(rawProfile, user), [rawProfile, user])
  const socialStats = useMemo(
    () => computeSocialProfileStats(S, { ...profile, ...rawProfile }, isFa),
    [S, profile, rawProfile, isFa]
  )

  const handleSelectMedal = award => {
    setSelectedMedal(award)
    if (award?.unseen) {
      const seen = new Set(Array.isArray(rawProfile.seenMedals) ? rawProfile.seenMedals : [])
      socialStats.earnedAwards.forEach(a => seen.add(a.id))
      syncProfileFields({ seenMedals: [...seen] }, update)
    }
  }

  const handleTogglePinMedal = medalId => {
    const current = Array.isArray(rawProfile.pinnedMedals) ? rawProfile.pinnedMedals : []
    const next = current.includes(medalId)
      ? current.filter(id => id !== medalId)
      : [...current, medalId]
    syncProfileFields({ pinnedMedals: next }, update)
    setSelectedMedal(prev => (prev && prev.id === medalId ? { ...prev, pinned: next.includes(medalId) } : prev))
  }

  const goBack = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav('/home', { replace: true })
  }

  const {
    sessionStreak = 0,
    doneThisMonth = 0,
    targetMonth = 12,
    freezesRemainingThisMonth = 2,
    freezesUsedThisMonth = 0,
    freezeShieldActive = false,
  } = streakData

  const bestStreak = Math.max(sessionStreak, extra.bestSessionRun || 0)
  const { currentTier, nextTier, progressToNext, remainingToNext, isMaxed, unlockedCount, totalCount } = milestone
  const metric = S?.heatmapMetric === 'vol' ? 'vol' : 'time'
  const progressPct = Math.round(progressToNext * 100)
  const shareTitle = isFa ? 'ساخت و اشتراک‌گذاری کارت پیوستگی' : 'Create and share a streak card'

  const openShare = () => share.open({
    kind: 'streak',
    statKey: 'milestones',
    isFa,
    title: isFa ? 'پیوستگی تمرین من' : 'My training streak',
    eyebrow: isFa ? 'پیوستگی و نشان‌ها' : 'Streaks and milestones',
    hero: {
      label: isFa ? currentTier.titleFa : currentTier.titleEn,
      value: fmt(sessionStreak),
      unit: isFa ? 'جلسهٔ پیوسته' : 'consecutive sessions',
      imageUrl: streakBadgeAssetUrl(currentTier.id),
    },
    metrics: [
      { label: isFa ? 'رکورد پیوستگی' : 'Longest streak', value: fmt(bestStreak) },
      { label: isFa ? 'نشان‌های پیوستگی' : 'Streak badges', value: fmt(unlockedCount), sub: isFa ? `از ${fmt(totalCount)} نشان` : `of ${totalCount} badges` },
    ],
    chart: buildStreakShareCalendar(S, { today: todayDate, isFa, metric, frozenDays: frozenDaysSet }),
    awards: socialStats.earnedAwards
      .filter(award => award.metric !== 'streak')
      .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      .slice(0, 3)
      .map(award => ({ name: award.name, imageUrl: medalAssetUrl(award.id) })),
    themeId: 'ember',
    formatId: 'post',
  })

  const motivationText = freezeShieldActive
    ? (isFa
        ? 'سپر فریز فعال است؛ با تمرین بعدی زنجیره‌ات را زنده نگه دار'
        : 'Freeze shield active — complete your next workout to keep the streak alive')
    : sessionStreak === 0
      ? (isFa
          ? 'اولین تمرین را ثبت کن تا شعلهٔ پیوستگی‌ات روشن شود'
          : 'Log your first workout to ignite your streak')
      : sessionStreak >= bestStreak
        ? (isFa
            ? 'عالی پیش می‌روی — ادامه بده تا رکورد جدید ثبت کنی'
            : 'Keep it up to set a new personal record')
        : (isFa
            ? `تنها ${fmt(bestStreak - sessionStreak)} جلسه تا شکستن رکورد شخصی‌ات`
            : `${bestStreak - sessionStreak} more sessions to beat your personal record`)

  return (
    <div dir={isFa ? 'rtl' : 'ltr'} className="narrow flex flex-col gap-5 pb-24 sm:gap-6">
      <SubPageHeader
        title={isFa ? 'پیوستگی و نشان‌ها' : 'Milestones'}
        backLabel={isFa ? 'خانه' : t('Home')}
        onBack={goBack}
        actions={(
          <button type="button" className="iconbtn shrink-0" onClick={openShare} aria-haspopup="dialog" aria-label={shareTitle} title={shareTitle}>
            <Icon name="share" size={17} />
          </button>
        )}
      />

      {/* 1. Hero 3D Badge Stage */}
      <section className="relative overflow-hidden rounded-[28px] bg-[var(--surface-card)] border border-[var(--sep)] px-4 pt-5 pb-6 text-center shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)] dark:bg-[#0B0F14]">
        {/* Subtle Ever Health Atmospheric Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 inset-x-0 h-56 blur-3xl opacity-15 dark:opacity-40"
          style={{
            background: `radial-gradient(circle at 50% 35%, ${currentTier.accent} 0%, transparent 70%)`,
          }}
        />

        {/* Active Tier Pill */}
        <div className="relative flex justify-center">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold border bg-[var(--surface-2)]/90 dark:bg-white/[0.06] text-[var(--label)]"
            style={{ borderColor: sessionStreak > 0 ? currentTier.cardBorder : 'var(--sep)' }}
          >
            <span
              className="size-2 rounded-full"
              style={{ background: sessionStreak > 0 ? currentTier.accent : 'var(--label-3)' }}
            />
            <span>{isFa ? currentTier.titleFa : currentTier.titleEn}</span>
          </span>
        </div>

        {/* 3D Interactive Medallion */}
        <StreakHeroBadge3D
          tier={currentTier}
          streakCount={sessionStreak}
          unlocked={sessionStreak > 0}
          size={150}
          showRays
          isFa={isFa}
          className="my-1"
        />

        {/* Hero Number */}
        <div className="relative mt-2">
          <div className="text-[52px] font-black leading-none tracking-tight text-[var(--label)] tabular-nums">
            {fmt(sessionStreak)}
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-[var(--sep)] dark:bg-white/15" aria-hidden="true" />
            <span className="text-[13px] font-extrabold text-[var(--label)]">
              {isFa ? 'جلسه پیوسته' : 'Session Streak'}
            </span>
            <span className="h-px w-12 bg-[var(--sep)] dark:bg-white/15" aria-hidden="true" />
          </div>

          <p className="mt-2 mb-0 text-[12px] font-medium text-[var(--label-2)] leading-relaxed max-w-xs mx-auto">
            {motivationText}
          </p>
        </div>
      </section>

      {/* 2. Two Primary Stat Cards (This Month & This Year) */}
      <div className="grid grid-cols-2 gap-4">
        <div
          className="rounded-[22px] bg-[var(--surface-card)] border border-[var(--sep)] p-4 text-center shadow-[0_2px_12px_-2px_rgba(0,0,0,0.03)] dark:bg-gradient-to-b dark:from-emerald-950/35 dark:to-[#0D1311] dark:border-emerald-500/18"
        >
          <div className="text-[30px] font-black leading-none tabular-nums text-emerald-600 dark:text-emerald-400">
            {fmt(doneThisMonth)}
          </div>
          <div className="mt-2 text-[12.5px] font-bold text-[var(--label)]">
            {isFa ? 'جلسه در این ماه' : 'Sessions this month'}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[var(--label-3)] tabular-nums">
            {isFa ? `هدف ماهانه: ${fmt(targetMonth)} جلسه` : `Monthly target: ${targetMonth}`}
          </div>
        </div>

        <div
          className="rounded-[22px] bg-[var(--surface-card)] border border-[var(--sep)] p-4 text-center shadow-[0_2px_12px_-2px_rgba(0,0,0,0.03)] dark:bg-gradient-to-b dark:from-emerald-950/35 dark:to-[#0D1311] dark:border-emerald-500/18"
        >
          <div className="text-[30px] font-black leading-none tabular-nums text-emerald-600 dark:text-emerald-400">
            {fmt(extra.doneThisYear)}
          </div>
          <div className="mt-2 text-[12.5px] font-bold text-[var(--label)]">
            {isFa ? 'جلسه در امسال' : 'Sessions this year'}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[var(--label-3)] tabular-nums">
            {isFa ? `بهترین رکورد: ${fmt(bestStreak)} جلسه` : `Best run: ${bestStreak}`}
          </div>
        </div>
      </div>

      {/* 3. Next Milestone Progress Card */}
      <section className="rounded-[24px] bg-[var(--surface-card)] border border-sky-500/20 dark:border-sky-400/20 p-4 sm:p-5 shadow-[0_4px_20px_-4px_rgba(2,132,199,0.08)] dark:bg-gradient-to-br dark:from-[#0C1921] dark:via-[#0D131A] dark:to-[#0C151F]">
        {isMaxed ? (
          <p className="m-0 text-[13.5px] font-extrabold text-[var(--label)] leading-relaxed">
            {isFa
              ? 'به بالاترین قلهٔ پیوستگی و تالار مشاهیر بیوپاد رسیده‌ای!'
              : 'You have reached the Hall of Fame pinnacle!'}
          </p>
        ) : (
          <p className="m-0 text-[13.5px] font-bold text-[var(--label)] leading-relaxed">
            {isFa ? (
              <>
                تا الان{' '}
                <span className="font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {fmt(sessionStreak)} جلسه
                </span>{' '}
                پیوسته داشتی — فقط{' '}
                <span className="font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {fmt(remainingToNext)} جلسه
                </span>{' '}
                تا نشان «{nextTier.titleFa}» باقی مونده.
              </>
            ) : (
              <>
                You’ve kept it up for{' '}
                <span className="font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {sessionStreak} sessions
                </span>{' '}
                — just{' '}
                <span className="font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {remainingToNext}
                </span>{' '}
                to go until “{nextTier.titleEn}”.
              </>
            )}
          </p>
        )}

        <p className="mt-2.5 mb-0 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">
          {isFa
            ? 'با ثبت منظم هر جلسه تمرینی، ردهٔ نشان ۳بعدی تو ارتقا پیدا می‌کند.'
            : 'Complete your scheduled workouts regularly to unlock higher 3D milestone badges.'}
        </p>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1 h-2.5 rounded-full bg-black/[0.07] dark:bg-white/[0.1] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-sky-500 via-teal-400 to-emerald-400 transition-all duration-700"
              style={{ width: `${Math.max(sessionStreak > 0 ? 4 : 0, progressPct)}%` }}
            />
          </div>
          <span
            dir="ltr"
            className="shrink-0 text-[12px] font-extrabold text-[var(--label-2)] tabular-nums"
          >
            <span className="text-emerald-600 dark:text-emerald-400">{fmt(sessionStreak)}</span>
            {' / '}
            {fmt(nextTier ? nextTier.days : currentTier.days)}
          </span>
        </div>
      </section>

      {/* 4. GitHub-Style Contribution Heatmap (replaces Check-in Calendar) */}
      <section
        aria-labelledby="streak-heatmap-title"
        className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--sep)] p-4 sm:p-5 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04)]"
      >
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="min-w-0">
            <h2
              id="streak-heatmap-title"
              className="m-0 text-[15px] font-extrabold text-[var(--label)] truncate"
            >
              {isFa ? 'تقویم پیوستگی تمرین' : 'Consistency Calendar'}
            </h2>
            <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
              {isFa ? '۵۲ هفتهٔ اخیر · لمس هر روز برای جزئیات' : 'Last 52 weeks · tap any day to inspect'}
            </p>
          </div>

          <Segmented
            className="shrink-0 whitespace-nowrap !rounded-xl !border !border-[var(--sep)] [&_button]:min-h-8 [&_button]:!px-2.5 [&_button]:!text-xs [&_.on]:!text-blue-700 dark:[&_.on]:!text-blue-300 [&_.seg-sel]:!rounded-lg [&_.seg-sel]:!bg-blue-500/10 [&_.seg-sel]:!shadow-none"
            value={metric}
            onChange={next => update(s => { s.heatmapMetric = next })}
            options={[
              { value: 'time', label: isFa ? 'زمان' : t('Time') },
              { value: 'vol', label: isFa ? 'حجم' : 'Volume' },
            ]}
          />
        </div>

        <div className="min-w-0 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/55 dark:bg-black/25 px-3 py-3">
          <Heatmap
            S={S}
            metric={metric}
            compact
            weeks={52}
            showAllDayLabels
            largeCells
            hideInspector
            hideLegend
            allowEmptyDayClick
            frozenDays={frozenDaysSet}
            onDay={setModalDayKey}
          />
        </div>

        {/* Heatmap Legend & History Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[var(--label-2)]">
          <div className="flex items-center gap-3">
            <div className="hm-legend !mt-0 !gap-1">
              <span>{isFa ? 'کم' : 'Less'}</span>
              <div className="hm-c l0" aria-hidden="true" />
              <div className="hm-c l1" aria-hidden="true" />
              <div className="hm-c l2" aria-hidden="true" />
              <div className="hm-c l3" aria-hidden="true" />
              <div className="hm-c l4" aria-hidden="true" />
              <span>{isFa ? 'زیاد' : 'More'}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
              <Icon name="snowflake" size={11} />
              <span>{isFa ? 'فریز' : 'Freeze'}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => nav('/history')}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--sep)] px-2.5 py-1 text-[11px] font-bold text-[var(--label)] transition-colors cursor-pointer active:scale-95"
          >
            <span>{isFa ? 'تاریخچه کامل' : t('History')}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={11} />
          </button>
        </div>
      </section>

      {/* 5. Streak Freeze Status & Rules Explanation */}
      <StreakFreezeRulesCard
        freezesRemaining={freezesRemainingThisMonth}
        freezesUsed={freezesUsedThisMonth}
        freezeShieldActive={freezeShieldActive}
        isFa={isFa}
      />

      {/* 6. 12-Tier Streak Milestones Grid */}
      <StreakMilestoneGrid
        sessionStreak={sessionStreak}
        currentTierId={currentTier.id}
        isFa={isFa}
      />

      {/* 7. Medals & Achievements Shelf (2-row non-scrolling grid; "مشاهده همه" opens full gallery) */}
      <MedalShelfCard
        title={isFa ? 'مدال‌ها و افتخارات' : 'Awards & Medals'}
        shelfAwards={socialStats.shelfAwards}
        awardCount={socialStats.awardCount}
        totalCount={socialStats.awards.length}
        onSelectMedal={handleSelectMedal}
        onOpenAll={() => setShowAwardsModal(true)}
        layout="grid"
        isFa={isFa}
      />

      {/* Modals */}
      <ShareCardStudio {...share.studioProps} />
      <ActivityDayModal
        isOpen={Boolean(modalDayKey)}
        dayKey={modalDayKey}
        isFrozen={frozenDaysSet.has(modalDayKey)}
        S={S}
        workouts={S?.workouts || []}
        onClose={() => setModalDayKey(null)}
      />

      {selectedMedal && (
        <MedalDetailModal
          award={selectedMedal}
          handle={handle}
          isFa={isFa}
          onTogglePin={handleTogglePinMedal}
          onClose={() => setSelectedMedal(null)}
        />
      )}

      {showAwardsModal && (
        <AwardsGalleryModal
          awards={socialStats.awards}
          earnedAwards={socialStats.earnedAwards}
          lockedAwards={socialStats.lockedAwards}
          onSelectMedal={award => {
            setShowAwardsModal(false)
            handleSelectMedal(award)
          }}
          onTogglePin={handleTogglePinMedal}
          onClose={() => setShowAwardsModal(false)}
          isFa={isFa}
        />
      )}
    </div>
  )
}
