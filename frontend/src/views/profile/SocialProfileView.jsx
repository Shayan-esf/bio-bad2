import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isFaLang, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getMergedProfile, syncProfileFields } from '@shared/lib/profile/profile-sync.js'
import { computeSocialProfileStats, deriveSocialHandle } from '@domains/profile/index.js'
import { progressPhotosOf } from '@domains/stats/lib/progress-photos.js'
import { exerciseRecordsOf } from '@domains/stats/lib/history-records.js'
import { calculateMembershipStats } from '@domains/membership/lib/membership-model.js'

import ProfileHeader from './components/ProfileHeader.jsx'
import MedalShelfCard, {
  AwardsGalleryModal,
  MedalDetailModal,
} from './components/MedalShelfCard.jsx'
import MomentsFanCard, { MomentsGalleryModal } from './components/MomentsFanCard.jsx'
import GymPassProfileCard from './components/GymPassProfileCard.jsx'
import YearlyHistoryCard from './components/YearlyHistoryCard.jsx'
import TopPRsCard from './components/TopPRsCard.jsx'
import WeeklyStreakCard from './components/WeeklyStreakCard.jsx'
import WeightJourneyCard from './components/WeightJourneyCard.jsx'
import EditSocialProfileSheet from './components/EditSocialProfileSheet.jsx'
import MonthlyRecapModal, { NameTicker, StoryRings } from './components/MonthlyRecapModal.jsx'
import { SocialAvatar, compressImageFile } from './components/ProfileShared.jsx'

const PULL_REACH = 148

export default function SocialProfileView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = isFaLang()

  const bannerInputRef = useRef(null)
  const momentInputRef = useRef(null)
  const touchStartYRef = useRef(null)

  const [scrollY, setScrollY] = useState(0)
  const [pullPx, setPullPx] = useState(0)
  const [showEditSheet, setShowEditSheet] = useState(false)
  const [showAwardsModal, setShowAwardsModal] = useState(false)
  const [showMomentsModal, setShowMomentsModal] = useState(false)
  const [selectedMedal, setSelectedMedal] = useState(null)
  const [showRecap, setShowRecap] = useState(false)

  const profile = useMemo(() => getMergedProfile(S, user), [S, user])
  const rawProfile = S?.profile || {}

  const displayName =
    rawProfile.fullName ||
    user?.name ||
    (profile.gender === 'female'
      ? (isFa ? 'ورزشکار بیوپاد' : 'BioPad Athlete')
      : (isFa ? 'قهرمان بیوپاد' : 'BioPad Athlete'))

  const handle = useMemo(() => deriveSocialHandle(rawProfile, user), [rawProfile, user])
  const badge = rawProfile.badge ?? 'blue'

  const stats = useMemo(
    () => computeSocialProfileStats(S, { ...profile, ...rawProfile }, isFa),
    [S, profile, rawProfile, isFa]
  )

  const progressPhotos = useMemo(() => progressPhotosOf(S), [S])
  const socialMoments = useMemo(
    () => (Array.isArray(rawProfile.socialMoments) ? rawProfile.socialMoments : []),
    [rawProfile.socialMoments]
  )
  const membershipStats = useMemo(
    () => calculateMembershipStats(S, null, todayISO(), false),
    [S]
  )
  const topPRs = useMemo(
    () => exerciseRecordsOf(S, S?.workouts || []).slice(0, 3),
    [S]
  )

  // Track window scroll for collapsing sticky header
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Touch pull-down-to-recap gesture (mirrors GymMane's _move / _release)
  const onTouchStart = e => {
    if (window.scrollY > 2 || showRecap || showEditSheet || showAwardsModal || selectedMedal) return
    touchStartYRef.current = e.touches?.[0]?.clientY ?? null
  }

  const onTouchMove = e => {
    if (touchStartYRef.current == null) return
    const y = e.touches?.[0]?.clientY ?? touchStartYRef.current
    const dy = y - touchStartYRef.current
    if (dy <= 0) {
      setPullPx(0)
      return
    }
    const damped = Math.min(PULL_REACH * 1.25, dy * 0.56)
    setPullPx(damped)
  }

  const onTouchEnd = () => {
    if (touchStartYRef.current == null) return
    touchStartYRef.current = null
    if (pullPx >= PULL_REACH) {
      setPullPx(0)
      setShowRecap(true)
      return
    }
    setPullPx(0)
  }

  const pullProgress = Math.min(1, pullPx / PULL_REACH)
  const pullArmed = pullPx >= PULL_REACH

  const handleBannerUpload = async e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const dataUrl = await compressImageFile(file, 1400, 800, 0.8)
      syncProfileFields({ bannerUrl: dataUrl }, update)
      toast(isFa ? 'تصویر کاور پروفایل به‌روزرسانی شد' : 'Profile cover updated')
    } catch {
      toast(isFa ? 'خطا در بارگذاری تصویر' : 'Failed to load image')
    }
  }

  const handleMomentUpload = async e => {
    const files = Array.from(e.target.files || []).slice(0, 4)
    e.target.value = ''
    if (!files.length) return
    try {
      const nextItems = []
      for (const file of files) {
        const url = await compressImageFile(file, 1080, 1440, 0.82)
        nextItems.push({
          id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url,
          createdAt: new Date().toISOString(),
        })
      }
      const merged = [...nextItems, ...socialMoments].slice(0, 20)
      syncProfileFields({ socialMoments: merged }, update)
      toast(isFa ? 'عکس جدید به لحظه‌های پروفایل اضافه شد' : 'Photo added to your moments')
    } catch {
      toast(isFa ? 'خطا در ذخیره عکس' : 'Could not save photo')
    }
  }

  const handleDeleteMoment = id => {
    const next = socialMoments.filter(m => m.id !== id)
    syncProfileFields({ socialMoments: next }, update)
    toast(isFa ? 'عکس حذف شد' : 'Photo removed')
  }

  const handleShareProfile = async () => {
    const text = isFa
      ? `${displayName} (@${handle}) در بیوپاد · ${toPersianDigits(stats.totalSessions)} تمرین · سطح ${toPersianDigits(stats.athleteLevel)} · ${toPersianDigits(stats.awardCount)} مدال`
      : `${displayName} (@${handle}) on BioPad · ${stats.totalSessions} workouts · Lv. ${stats.athleteLevel} · ${stats.awardCount} medals`
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName, text })
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        toast(isFa ? 'خلاصه پروفایل کپی شد' : 'Profile summary copied')
      }
    } catch {
      // User dismissed share sheet
    }
  }

  const handleToggleWeightPrivacy = () => {
    syncProfileFields({ hideWeightOnProfile: !rawProfile.hideWeightOnProfile }, update)
  }

  const handleSaveProfile = patch => {
    syncProfileFields(patch, update)
    toast(isFa ? 'تغییرات پروفایل ذخیره شد' : 'Profile updated')
  }

  const handleSelectMedal = award => {
    setSelectedMedal(award)
    if (award?.unseen) {
      const seen = new Set(Array.isArray(rawProfile.seenMedals) ? rawProfile.seenMedals : [])
      stats.earnedAwards.forEach(a => seen.add(a.id))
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

  const handleShareRecap = async () => {
    const text = isFa
      ? `خلاصه ${stats.recap.monthName} من در بیوپاد: ${toPersianDigits(stats.recap.workouts)} تمرین، ${stats.recap.volumeSpan.value} ${stats.recap.volumeSpan.unit} حجم کل و ${toPersianDigits(stats.recap.earnedCount)} مدال!`
      : `My ${stats.recap.monthName} BioPad recap: ${stats.recap.workouts} workouts, ${stats.recap.volumeSpan.value} ${stats.recap.volumeSpan.unit} lifted & ${stats.recap.earnedCount} medals!`
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName, text })
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        toast(isFa ? 'متن خلاصه ماه کپی شد' : 'Recap summary copied')
      }
    } catch {
      // User dismissed share sheet
    }
  }

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))
  const weightVal = rawProfile.weightKg || profile.weightKg
  const statPills = [
    {
      icon: 'barbell',
      value: fmt(stats.totalSessions),
      label: isFa ? 'تمرین' : 'workouts',
    },
    {
      icon: 'timer',
      value: `${stats.trainedSpan.value} ${stats.trainedSpan.unit}`,
      label: '',
    },
    {
      icon: 'trendingUp',
      value: `${stats.liftedSpan.value} ${stats.liftedSpan.unit}`,
      label: '',
    },
    {
      icon: 'medal',
      value: isFa ? `سطح ${fmt(stats.athleteLevel)}` : `Lv. ${stats.athleteLevel}`,
      label: '',
    },
    ...(weightVal
      ? [{
          icon: 'scale',
          value: `${fmt(weightVal)} ${isFa ? 'کیلو' : S?.unit || 'kg'}`,
          label: '',
        }]
      : []),
  ]

  const goBack = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav('/settings/account', { replace: true })
  }

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className="relative min-h-screen bg-[var(--bg)] pb-28 overflow-x-clip"
    >
      <input
        ref={bannerInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleBannerUpload}
      />
      <input
        ref={momentInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleMomentUpload}
      />

      {/* Pull-to-Recap Background NameTicker & Traveller Avatar Overlay */}
      {pullProgress > 0.02 && (
        <div className="fixed inset-0 z-40 pointer-events-none flex flex-col items-center justify-center">
          <NameTicker
            text={displayName}
            className="absolute inset-0 text-[var(--label)]"
          />
          <div className="relative flex items-center justify-center">
            {pullArmed && <StoryRings size={132} />}
            <div
              style={{
                transform: `scale(${0.75 + 0.32 * pullProgress})`,
                transition: 'transform 180ms ease-out',
              }}
            >
              <SocialAvatar
                photoUrl={rawProfile.photoUrl || profile.photoUrl}
                avatarId={profile.avatarId}
                size={132}
              />
            </div>
          </div>
          <div
            className="mt-6 text-[14px] font-extrabold text-center px-6"
            style={{ opacity: Math.min(1, Math.max(0, (pullProgress - 0.35) / 0.5)) }}
          >
            {pullArmed
              ? (isFa ? 'رها کنید برای مشاهده خلاصه ماه' : 'Release to open recap')
              : (isFa ? `بکشید پایین برای خلاصه ${stats.recap.monthName}` : `Pull for ${stats.recap.monthName} recap`)}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div
        className="w-full transition-transform duration-200"
        style={{
          transform: pullPx > 0 ? `translateY(${Math.round(pullPx * 0.45)}px)` : undefined,
          opacity: pullProgress > 0 ? Math.max(0.15, 1 - pullProgress * 0.9) : 1,
        }}
      >
        <ProfileHeader
          displayName={displayName}
          handle={handle}
          bio={rawProfile.bio}
          badge={badge}
          photoUrl={rawProfile.photoUrl || profile.photoUrl}
          avatarId={profile.avatarId}
          bannerUrl={rawProfile.bannerUrl}
          scrollY={scrollY}
          pullProgress={pullProgress}
          onBack={goBack}
          onSettings={() => nav('/settings')}
          onShareProfile={handleShareProfile}
          onPickBanner={() => bannerInputRef.current?.click()}
          onEditProfile={() => setShowEditSheet(true)}
          onOpenRecap={() => setShowRecap(true)}
          isFa={isFa}
        />

        <div className="mx-auto max-w-[920px]">
          {/* Horizontal Stat Pills Strip */}
          <div className="mt-4 px-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {statPills.map((pill, i) => (
              <div
                key={i}
                className="shrink-0 h-9 px-3.5 rounded-full bg-[var(--surface-card)] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex items-center gap-2"
              >
                <Icon name={pill.icon} style={{ fontSize: 15 }} className="text-[var(--label)]" />
                <span className="text-[13px] font-black text-[var(--label)] tabular-nums">
                  {pill.value}
                </span>
                {pill.label && (
                  <span className="text-[12px] font-semibold text-[var(--label-2)]">
                    {pill.label}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Bento Cards Grid (1-col mobile, 2-col desktop mirroring GymMane's CardFlow) */}
          <div className="mt-6 px-4 sm:px-5 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* 1. Awards & Medals Shelf */}
            <MedalShelfCard
              shelfAwards={stats.shelfAwards}
              awardCount={stats.awardCount}
              onSelectMedal={handleSelectMedal}
              onOpenAll={() => setShowAwardsModal(true)}
              isFa={isFa}
            />

            {/* 2. Moments / Progress Photos Fan */}
            <MomentsFanCard
              socialMoments={socialMoments}
              progressPhotos={progressPhotos}
              onAddPhoto={() => momentInputRef.current?.click()}
              onOpenAll={() => setShowMomentsModal(true)}
              isFa={isFa}
            />

            {/* 3. Digital Gym Pass */}
            <GymPassProfileCard
              membershipStats={membershipStats}
              displayName={displayName}
              onOpenMembership={() => nav('/membership')}
              isFa={isFa}
            />

            {/* 4. Yearly Training History */}
            <YearlyHistoryCard
              stats={stats}
              onOpenHistory={() => nav('/history')}
              isFa={isFa}
            />

            {/* 5. Top Personal Records */}
            <TopPRsCard
              records={topPRs}
              unit={S?.unit || 'kg'}
              onOpenStats={() => nav('/stats')}
              isFa={isFa}
            />

            {/* 6. Streak & Weekly Goal */}
            <WeeklyStreakCard
              streak={stats.streak}
              weeklyProgress={stats.weeklyProgress}
              onOpenWorkout={() => nav('/workout')}
              isFa={isFa}
            />

            {/* 7. Weight & Goal Journey (with privacy toggle) */}
            <WeightJourneyCard
              weightJourney={stats.weightJourney}
              hidden={Boolean(rawProfile.hideWeightOnProfile)}
              onToggleHidden={handleToggleWeightPrivacy}
              onOpenWeightTrend={() => nav('/weight-trend')}
              isFa={isFa}
            />
          </div>
        </div>
      </div>

      {/* Modals & Sheets */}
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
          awards={stats.awards}
          earnedAwards={stats.earnedAwards}
          lockedAwards={stats.lockedAwards}
          onSelectMedal={award => {
            setShowAwardsModal(false)
            handleSelectMedal(award)
          }}
          onTogglePin={handleTogglePinMedal}
          onClose={() => setShowAwardsModal(false)}
          isFa={isFa}
        />
      )}

      {showEditSheet && (
        <EditSocialProfileSheet
          profile={{ ...profile, ...rawProfile }}
          displayName={displayName}
          handle={handle}
          onSave={handleSaveProfile}
          onOpenFullAccount={() => nav('/settings/account')}
          onClose={() => setShowEditSheet(false)}
          isFa={isFa}
        />
      )}

      {showMomentsModal && (
        <MomentsGalleryModal
          socialMoments={socialMoments}
          onAddPhoto={() => momentInputRef.current?.click()}
          onDeleteMoment={handleDeleteMoment}
          onOpenProgressPhotos={() => nav('/progress-photos')}
          onClose={() => setShowMomentsModal(false)}
          isFa={isFa}
        />
      )}

      {showRecap && (
        <MonthlyRecapModal
          displayName={displayName}
          handle={handle}
          badge={badge}
          photoUrl={rawProfile.photoUrl || profile.photoUrl}
          avatarId={profile.avatarId}
          recap={stats.recap}
          onShare={handleShareRecap}
          onClose={() => setShowRecap(false)}
          isFa={isFa}
        />
      )}
    </div>
  )
}
