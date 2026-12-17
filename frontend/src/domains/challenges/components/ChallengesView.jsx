import React, { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useChallenges } from '../hooks/useChallenges.js'
import ChallengeSectionNav from './ChallengeSectionNav.jsx'
import ChallengeHeroCard from './ChallengeHeroCard.jsx'
import ChallengeTodayTab from './ChallengeTodayTab.jsx'
import ChallengeTrendsTab from './ChallengeTrendsTab.jsx'
import ChallengeSettingsTab from './ChallengeSettingsTab.jsx'
import ChallengeDetailModal from './ChallengeDetailModal.jsx'
import ChallengeLeaderboardModal from './ChallengeLeaderboardModal.jsx'
import CreatePersonalChallengeModal from './CreatePersonalChallengeModal.jsx'
import { CoachChallengeCreatorModal } from '@domains/coaching/index.js'

const resolveInitialTab = tab => {
  if (tab === 'trends' || tab === 'stats') return 'trends'
  if (tab === 'settings') return 'settings'
  return 'today'
}

export default function ChallengesView({ onClose, isSheet = false }) {
  const { state: routeState } = useLocation()
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const share = useShareCard()

  const {
    loading,
    busyId,
    today,
    user,
    S,
    heatmapDays,
    refresh,
    joinChallenge,
    quickCheckin,
    createCustomChallenge,
    useStreakFreeze,
    inviteFriend,
    joinedActive,
    completedList,
    discoverList,
    checkedInTodayCount,
    overallPct,
    earnedPoints,
  } = useChallenges()

  const [viewTab, setViewTab] = useState(() => resolveInitialTab(routeState?.tab || routeState?.section))
  const [activeModalChallenge, setActiveModalChallenge] = useState(null)
  const [leaderboardChallenge, setLeaderboardChallenge] = useState(null)
  const [showCoachCreateModal, setShowCoachCreateModal] = useState(false)
  const [showPersonalCreateModal, setShowPersonalCreateModal] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const isUserCoach = Boolean(user?.admin || user?.coachId || user?.role === 'coach')

  const handleSavePrefs = nextPrefs => {
    update(draft => {
      draft.challengePrefs = {
        ...(draft.challengePrefs || {}),
        ...nextPrefs,
      }
    }, false)
    toast?.('تنظیمات چالش‌ها با موفقیت ذخیره شد')
  }

  const buildShareCard = () => ({
    kind: 'challenges',
    scope: 'challenges',
    statKey: 'challenges',
    isFa: true,
    themeId: 'performance',
    eyebrow: 'چالش‌های ورزشی بیوپاد',
    title: joinedActive[0]?.title || 'مسیر پیوستگی و رقابت ورزشی',
    subtitle: `${toPersianDigits(joinedActive.length)} چالش فعال · ${toPersianDigits(completedList.length)} تکمیل‌شده`,
    hero: {
      label: 'میانگین پیشرفت فعال',
      value: toPersianDigits(overallPct),
      unit: '٪',
      caption: `${toPersianDigits(checkedInTodayCount)} از ${toPersianDigits(joinedActive.length)} چالش امروز ثبت شده`,
      trend: overallPct >= 50 ? 'up' : 'flat',
    },
    metrics: [
      { label: 'چالش فعال', value: toPersianDigits(joinedActive.length), sub: 'در جریان', tone: 'info' },
      { label: 'تکمیل‌شده', value: toPersianDigits(completedList.length), sub: 'مدال', tone: 'info' },
      { label: 'امتیاز مدال', value: toPersianDigits(earnedPoints), sub: 'امتیاز', tone: 'accent' },
    ],
    quote: 'پیوستگی روزانه در چالش‌های کوچک، بزرگ‌ترین تغییرات بدنی را می‌سازد.',
    hashtags: ['#چالش_ورزشی', '#بیوپاد', '#پیوستگی'],
  })

  return (
    <div className={`narrow pb-24 select-none text-start relative isolate min-h-screen ${isSheet ? 'px-1' : ''}`} dir="rtl">
      {/* 1. Standard Page Header */}
      <PageHeader
        title="چالش‌های ورزشی"
        subtitle="چالش‌های روزانه و رتبه‌بندی"
        icon="trophy"
        iconColor="amber"
        iconSize="lg"
        heroImage={isSheet ? undefined : 'hero-challenges.webp'}
        backTo={isSheet ? undefined : '/home'}
        onBack={isSheet ? onClose : undefined}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle="راهنمای چالش‌ها و امتیازدهی"
        onShare={() => share.open(buildShareCard())}
        shareTitle="اشتراک‌گذاری گزارش چالش‌ها"
        actions={
          viewTab !== 'settings' ? (
            <button
              type="button"
              className="iconbtn"
              onClick={() => setViewTab('settings')}
              aria-label="تنظیمات چالش‌ها"
              title="تنظیمات چالش‌ها"
            >
              <Icon name="gear" size={16} />
            </button>
          ) : null
        }
      />

      {/* 2. Adaptive Hero Card — Full on Today, Compact on Trends & Settings */}
      <ChallengeHeroCard
        joinedActive={joinedActive}
        completedList={completedList}
        discoverList={discoverList}
        checkedInTodayCount={checkedInTodayCount}
        overallPct={overallPct}
        earnedPoints={earnedPoints}
        today={today}
        compact={viewTab !== 'today'}
        busyId={busyId}
        onQuickCheckin={quickCheckin}
        onJoinChallenge={joinChallenge}
        onOpenDetail={setActiveModalChallenge}
      />

      {/* 3. 3-Tab Segmented Navigation (Today / Trends / Settings) */}
      <ChallengeSectionNav active={viewTab} onSelect={setViewTab} />

      {/* 4. Active Tab Content */}
      <div id="challenges-tab-panel">
        {viewTab === 'today' && (
          <ChallengeTodayTab
            joinedActive={joinedActive}
            discoverList={discoverList}
            loading={loading}
            busyId={busyId}
            today={today}
            onQuickCheckin={quickCheckin}
            onJoinChallenge={joinChallenge}
            onOpenDetail={setActiveModalChallenge}
            onOpenLeaderboard={setLeaderboardChallenge}
            onOpenTrends={() => setViewTab('trends')}
            onOpenCreatePersonal={() => setShowPersonalCreateModal(true)}
            onUseFreeze={useStreakFreeze}
            onInviteFriend={inviteFriend}
          />
        )}

        {viewTab === 'trends' && (
          <ChallengeTrendsTab
            joinedActive={joinedActive}
            completedList={completedList}
            earnedPoints={earnedPoints}
            overallPct={overallPct}
            heatmapDays={heatmapDays}
            onOpenLeaderboard={setLeaderboardChallenge}
            onOpenDetail={setActiveModalChallenge}
            onInviteFriend={inviteFriend}
          />
        )}

        {viewTab === 'settings' && (
          <ChallengeSettingsTab
            S={S}
            isUserCoach={isUserCoach}
            onCreateCoachChallenge={() => setShowCoachCreateModal(true)}
            onSavePrefs={handleSavePrefs}
          />
        )}
      </div>

      {/* Detail & Log Modal */}
      <AnimatePresence>
        {activeModalChallenge && (
          <ChallengeDetailModal
            challenge={activeModalChallenge}
            user={user}
            onClose={() => setActiveModalChallenge(null)}
            onRefresh={refresh}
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

      {/* Coach Create Challenge Modal */}
      <AnimatePresence>
        {showCoachCreateModal && (
          <CoachChallengeCreatorModal
            onClose={() => setShowCoachCreateModal(false)}
            onCreated={() => {
              setShowCoachCreateModal(false)
              refresh()
            }}
          />
        )}
      </AnimatePresence>

      {/* Personal Challenge Creator Modal */}
      <CreatePersonalChallengeModal
        isOpen={showPersonalCreateModal}
        onClose={() => setShowPersonalCreateModal(false)}
        onCreate={createCustomChallenge}
      />

      {/* Info Dialog */}
      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa
        icon="trophy"
        tone="blue"
        category="مسابقات، استریک و انگیزش ورزشی"
        title="راهنمای چالش‌های ورزشی بیوپاد"
        bannerText="چالش‌های ورزشی کمک می‌کنند هدف‌های چند هفته‌ای به گام‌های روزانهٔ قابل اندازه‌گیری تبدیل شوند؛ چه در چالش اختصاصی مربی و چه در رقابت سراسری."
        pillars={[
          {
            tone: 'blue',
            icon: 'check',
            tag: 'ثبت روزانه',
            title: 'تکمیل سریع پیشرفت هر روز',
            desc: 'در تب «امروز» می‌توانید با یک لمس پیشرفت روزانهٔ چالش‌های استریک و تعداد جلسه را ثبت کنید یا جزئیات رکورد و وزن را وارد کنید.',
          },
          {
            tone: 'blue',
            icon: 'trophy',
            tag: 'رقابت و مدال',
            title: 'جدول رتبه‌بندی و ویترین مدال‌ها',
            desc: 'در تب «روند» جایگاه خودتان را میان شرکت‌کنندگان ببینید و پس از رسیدن به ۱۰۰٪، مدال افتخار و امتیاز هر چالش را دریافت کنید.',
          },
          {
            tone: 'blue',
            icon: 'gear',
            tag: 'شخصی‌سازی',
            title: 'همگام‌سازی و اولویت صفحه امروز',
            desc: 'در تب «تنظیمات» تعیین کنید کدام چالش روی کارت صفحه امروز اولویت داشته باشد و همگام‌سازی خودکار تمرینات را مدیریت کنید.',
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
