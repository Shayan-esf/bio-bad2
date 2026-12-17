import { useGymMembership } from '../hooks/useGymMembership.js'
import { getTierConfig } from '../lib/membership-theme.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import GymMembershipExpiryAlert from './GymMembershipExpiryAlert.jsx'
import { GymCoachNoteCard } from '@domains/today/index.js'
import MembershipBadgesSection from './MembershipBadgesSection.jsx'
import GymMembershipEmptyCard from './GymMembershipEmptyCard.jsx'
import MembershipCardHero from './MembershipCardHero.jsx'
import MembershipMetricsGrid from './MembershipMetricsGrid.jsx'
import MembershipAllTimeSection from './MembershipAllTimeSection.jsx'
import MembershipAttendanceSection from './MembershipAttendanceSection.jsx'
import GymMembershipSessionHistory from './GymMembershipSessionHistory.jsx'
import MembershipTuitionSection from './MembershipTuitionSection.jsx'
import TurnstileQrModal from './TurnstileQrModal.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function GymMembershipView() {
  const {
    isFa,
    nav,
    stats,
    allTimeStats,
    badgesResult,
    weeklyAttendance,
    membership,
    athleteName,
    sampleGym,
    cardFlipped,
    setCardFlipped,
    showQrModal,
    setShowQrModal,
    openRenewModal,
    openAttendanceModal,
    handleLoadDemo,
    handleDeleteMembership,
  } = useGymMembership()

  const tierConfig = getTierConfig(membership?.tier)

  if (!stats.hasMembership) {
    return (
      <GymMembershipEmptyCard
        isFa={isFa}
        nav={nav}
        openRenewModal={openRenewModal}
        handleLoadDemo={handleLoadDemo}
        sampleGym={sampleGym}
      />
    )
  }

  return (
    <div className="narrow relative isolate min-h-screen" style={{ paddingBottom: 60, direction: isFa ? 'rtl' : 'ltr' }}>
      {/* Top Page Header */}
      <PageHeader
        title={isFa ? 'کارت و اشتراک باشگاه' : 'Gym & Club Pass'}
        subtitle={
          stats.isExpired
            ? (isFa ? 'دوره منقضی شده · نیاز به تمدید' : 'Membership expired · Renewal required')
            : (isFa
                ? `${toPersianDigits(stats.daysRemaining)} روز اعتبار · ${toPersianDigits(stats.remainingSessions ?? '∞')} جلسه باقیمانده`
                : `${stats.daysRemaining} days left · ${stats.remainingSessions ?? '∞'} sessions left`)
        }
        icon="trophy"
        iconColor="slate"
        heroImage="hero-membership.webp"
        onBack={() => nav(-1)}
        actions={
          <button
            type="button"
            className="iconbtn"
            onClick={() => openRenewModal('renew')}
            title={isFa ? 'تمدید اشتراک' : 'Renew'}
            style={{
              background: 'var(--surface-2)',
              color: 'var(--purple)',
              width: 36,
              height: 36,
              borderRadius: 'var(--r-sm)',
            }}
          >
            <Icon name="arrowPath" />
          </button>
        }
      />

      {/* Expiry Warning Alert Banner */}
      <GymMembershipExpiryAlert stats={stats} onRenew={() => openRenewModal('renew')} />

      {/* Hero Pass: BioPad Luminescent Digital Pass */}
      <MembershipCardHero
        membership={membership}
        tierConfig={tierConfig}
        cardFlipped={cardFlipped}
        setCardFlipped={setCardFlipped}
        setShowQrModal={setShowQrModal}
        athleteName={athleteName}
        isFa={isFa}
      />

      {/* Coach Dedicated Note on Gym Card */}
      {membership.coachNote && (
        <div style={{ marginBottom: 20 }}>
          <GymCoachNoteCard membership={membership} />
        </div>
      )}

      {/* 4 BioPad Metric Cards Grid */}
      <MembershipMetricsGrid
        stats={stats}
        membership={membership}
        isFa={isFa}
        openAttendanceModal={openAttendanceModal}
      />

      {/* All-Time Participation & Club Tenure Section */}
      <MembershipAllTimeSection
        allTimeStats={allTimeStats}
        isFa={isFa}
      />

      {/* Membership Badges & Consistency Section */}
      <MembershipBadgesSection
        badges={badgesResult.badges}
        unlockedCount={badgesResult.unlockedCount}
        totalCount={badgesResult.totalCount}
        isFa={isFa}
      />

      {/* Detailed Weekly Session History & Deducted Quota Breakdown */}
      <GymMembershipSessionHistory
        weeklyAttendance={weeklyAttendance}
        stats={stats}
        isFa={isFa}
        nav={nav}
      />

      {/* Tuition, Subscription & History Management */}
      <MembershipTuitionSection
        membership={membership}
        isFa={isFa}
        openRenewModal={openRenewModal}
        handleDeleteMembership={handleDeleteMembership}
      />

      {/* Fullscreen High-Contrast Turnstile QR Modal */}
      <TurnstileQrModal
        show={showQrModal}
        onClose={() => setShowQrModal(false)}
        gymName={membership.gymName}
        cardCode={membership.cardCode || 'BP-8842'}
        athleteName={athleteName}
        isFa={isFa}
      />
    </div>
  )
}
