import { useState, useMemo, useEffect, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import {
  calculateMembershipStats,
  calculateAllTimeMembershipStats,
  calculateMembershipBadges,
  demoMembership,
  generateWeeklyAttendance,
  formatCurrencyToman,
  membershipOf,
} from '@domains/membership/lib/membership-model.js'
import { getSampleGym, subscribeSampleGym, loadSampleGym } from '@domains/membership/lib/sample-gym.js'
import {
  fetchMembership,
  saveMembership,
  deleteMembership,
} from '@domains/membership/lib/membership-api.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import QrCanvas from '@shared/ui/qr/QrCanvas.jsx'
import MembershipRenewSheet from '@domains/membership/components/MembershipRenewSheet.jsx'
import MembershipAttendanceSheet from '@domains/membership/components/MembershipAttendanceSheet.jsx'
import MembershipBadgesSection from './components/MembershipBadgesSection.jsx'
import GymMembershipExpiryAlert from '@domains/membership/components/GymMembershipExpiryAlert.jsx'
import GymCoachNoteCard from '@domains/today/features/gym-membership/GymCoachNoteCard.jsx'

export default function GymMembershipView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const openSheet = useUI(s => s.openSheet)
  const toast = useUI(s => s.toast)
  const sampleGym = useSyncExternalStore(subscribeSampleGym, getSampleGym)

  const [cardFlipped, setCardFlipped] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)
  const [loadingServer, setLoadingServer] = useState(false)

  // Fetch from server on mount
  useEffect(() => {
    let active = true
    setLoadingServer(true)
    loadSampleGym()
    fetchMembership()
      .then(res => {
        if (!active) return
        if (res?.ok && res.membership) {
          update(s => {
            s.gymMembership = res.membership
          })
        }
      })
      .catch(err => console.warn('[GymMembershipView] fetchMembership failed:', err))
      .finally(() => {
        if (active) setLoadingServer(false)
      })
    return () => {
      active = false
    }
  }, [update])

  // fallback = false to detect empty state when user hasn't registered a membership
  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])
  const allTimeStats = useMemo(
    () => calculateAllTimeMembershipStats(S),
    [S, sampleGym]
  )
  const badgesResult = useMemo(
    () => calculateMembershipBadges(S, stats, allTimeStats),
    [S, stats, allTimeStats]
  )
  const weeklyAttendance = useMemo(
    () => stats.membership ? generateWeeklyAttendance(S, stats.membership.startDate, stats.membership.endDate) : [],
    [S, stats.membership]
  )

  const membership = stats.membership
  const athleteName = user?.name || membership?.memberName || (isFa ? 'ورزشکار بیوپاد' : 'BioPad Athlete')

  const openRenewModal = (mode = 'renew') => {
    openSheet(close => <MembershipRenewSheet close={close} mode={mode} />)
  }

  const openAttendanceModal = () => {
    openSheet(close => <MembershipAttendanceSheet close={close} />)
  }

  const handleLoadDemo = async () => {
    const demo = { ...demoMembership(), issuedBy: 'self', isActive: true, isDefaultDemo: false }
    update(s => {
      s.gymMembership = demo
    })
    try {
      await saveMembership(demo)
      toast(isFa ? 'نمونه کارت اشتراک با موفقیت بارگذاری و ذخیره شد' : 'Demo gym pass loaded and saved')
    } catch {
      toast(isFa ? 'نمونه کارت بارگذاری شد' : 'Demo pass loaded')
    }
  }

  const handleDeleteMembership = async () => {
    if (!window.confirm(isFa ? 'آیا از حذف و غیرفعال‌سازی این کارت باشگاه اطمینان دارید؟' : 'Are you sure you want to deactivate this gym pass?')) {
      return
    }
    update(s => {
      s.gymMembership = null
    })
    try {
      await deleteMembership()
      toast(isFa ? 'کارت باشگاه با موفقیت حذف شد' : 'Gym pass removed')
    } catch {
      toast(isFa ? 'کارت به صورت محلی پاک شد' : 'Gym pass cleared locally')
    }
  }

  // Tier visual mapping
  const tierConfig = {
    gold: {
      nameFa: 'اشتراک طلایی',
      nameEn: 'Gold Pass',
      gradient: 'linear-gradient(135deg, #1E1B18 0%, #2A2318 50%, #151412 100%)',
      accentGlow: 'rgba(234, 179, 8, 0.25)',
      badgeBg: 'linear-gradient(90deg, #F59E0B, #D97706)',
      chipColor: '#FBBF24',
      border: 'rgba(234, 179, 8, 0.35)',
    },
    vip: {
      nameFa: 'اشتراک VIP',
      nameEn: 'VIP Platinum',
      gradient: 'linear-gradient(135deg, #181524 0%, #221733 50%, #12101A 100%)',
      accentGlow: 'rgba(168, 85, 247, 0.3)',
      badgeBg: 'linear-gradient(90deg, #A855F7, #7C3AED)',
      chipColor: '#C084FC',
      border: 'rgba(168, 85, 247, 0.4)',
    },
    silver: {
      nameFa: 'اشتراک نقره‌ای',
      nameEn: 'Silver Pass',
      gradient: 'linear-gradient(135deg, #1A1F26 0%, #202936 50%, #13171F 100%)',
      accentGlow: 'rgba(59, 130, 246, 0.25)',
      badgeBg: 'linear-gradient(90deg, #3B82F6, #2563EB)',
      chipColor: '#93C5FD',
      border: 'rgba(59, 130, 246, 0.35)',
    },
    standard: {
      nameFa: 'اشتراک استاندارد',
      nameEn: 'Standard Pass',
      gradient: 'linear-gradient(135deg, #18181B 0%, #27272A 50%, #09090B 100%)',
      accentGlow: 'rgba(113, 113, 122, 0.25)',
      badgeBg: 'linear-gradient(90deg, #71717A, #52525B)',
      chipColor: '#A1A1AA',
      border: 'rgba(113, 113, 122, 0.35)',
    },
  }[membership?.tier || 'gold'] || {
    nameFa: 'اشتراک طلایی',
    nameEn: 'Gold Pass',
    gradient: 'linear-gradient(135deg, #1E1B18 0%, #2A2318 50%, #151412 100%)',
    accentGlow: 'rgba(234, 179, 8, 0.25)',
    badgeBg: 'linear-gradient(90deg, #F59E0B, #D97706)',
    chipColor: '#FBBF24',
    border: 'rgba(234, 179, 8, 0.35)',
  }

  if (!stats.hasMembership) {
    return (
      <div className="narrow" style={{ paddingBottom: 60, direction: isFa ? 'rtl' : 'ltr' }}>
        <PageHeader
          title={isFa ? 'کارت و اشتراک باشگاه' : 'Gym & Club Pass'}
          subtitle={isFa ? 'بدون اشتراک فعال · ثبت خوداظهاری یا تأیید مربی' : 'No active pass · Self-declare or coach activation'}
          icon="trophy"
          iconColor="peach"
          onBack={() => nav(-1)}
        />

        <div
          className="card"
          style={{
            marginTop: 14,
            padding: '28px 20px',
            textAlign: 'center',
            background: 'var(--surface)',
            border: '1px dashed color-mix(in srgb, var(--purple) 35%, var(--sep))',
            borderRadius: 'var(--r-card, 18px)',
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              background: 'color-mix(in srgb, var(--purple) 14%, var(--surface-2))',
              color: 'var(--purple)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              margin: '0 auto 16px',
            }}
          >
            <Icon name="trophy" />
          </div>

          <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 800 }}>
            {isFa ? 'کارت اشتراک باشگاهی ثبت نشده است' : 'No Active Gym Pass Found'}
          </h3>

          <p style={{ margin: '0 0 20px', fontSize: 13, lineHeight: 1.7, color: 'var(--label-2)', maxWidth: 440, marginLeft: 'auto', marginRight: 'auto' }}>
            {isFa
              ? 'شما می‌توانید کارت عضویت باشگاه خود را به صورت خوداظهاری ثبت کنید تا جلسات با انجام تمرینات به صورت خودکار کسر شوند، یا منتظر فعال‌سازی کارت از سوی مربی خود باشید.'
              : 'You can self-declare your gym membership so sessions auto-deduct as you complete workouts, or wait for your coach to issue an authorized pass.'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 360, margin: '0 auto' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openRenewModal('renew')}
              style={{
                width: '100%',
                height: 46,
                borderRadius: 'var(--r-card)',
                background: 'var(--action-bg, #0A090A)',
                color: 'var(--action-fg, #FFFFFF)',
                fontSize: 14,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Icon name="plus" />
              <span>{isFa ? 'ثبت خوداظهاری کارت باشگاه' : 'Declare Gym Membership'}</span>
            </button>

            <button
              type="button"
              onClick={handleLoadDemo}
              style={{
                width: '100%',
                height: 42,
                borderRadius: 'var(--r-card)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 13,
                fontWeight: 600,
                border: '1px solid var(--sep)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Icon name="sparkles" style={{ color: 'var(--purple)' }} />
              <span>{isFa ? `بارگذاری نمونه پیش‌فرض${sampleGym?.name ? ` (${sampleGym.name})` : ''}` : 'Load Default Demo Pass'}</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="narrow" style={{ paddingBottom: 60, direction: isFa ? 'rtl' : 'ltr' }}>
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
        iconColor="peach"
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
      <div style={{ marginTop: 8, marginBottom: 20 }}>
        <div
          onClick={() => setCardFlipped(!cardFlipped)}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 420,
            margin: '0 auto',
            aspectRatio: '1.58 / 1',
            borderRadius: 22,
            background: tierConfig.gradient,
            border: `1px solid ${tierConfig.border}`,
            boxShadow: `0 14px 34px -8px rgba(0,0,0,0.45), 0 0 40px -10px ${tierConfig.accentGlow}`,
            padding: '22px 24px',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            cursor: 'pointer',
            overflow: 'hidden',
            userSelect: 'none',
            transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.985)' }}
          onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
        >
          {/* Holographic light sheen background effect */}
          <div
            style={{
              position: 'absolute',
              top: -60,
              right: -60,
              width: 180,
              height: 180,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${tierConfig.accentGlow} 0%, transparent 70%)`,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -50,
              left: -50,
              width: 160,
              height: 160,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {!cardFlipped ? (
            /* FRONT FACE */
            <>
              {/* Pass Top Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 2 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ fontSize: 13, color: tierConfig.chipColor }}>✦</span>
                    <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, letterSpacing: '-0.02em', color: '#F8FAFC' }}>
                      {membership.gymName}
                    </h2>
                  </div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>
                    {membership.planName}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: membership.issuedBy === 'coach'
                        ? 'rgba(34, 197, 94, 0.25)'
                        : 'rgba(59, 130, 246, 0.25)',
                      color: membership.issuedBy === 'coach' ? '#4ADE80' : '#93C5FD',
                      fontSize: 10,
                      fontWeight: 700,
                      border: `1px solid ${membership.issuedBy === 'coach' ? 'rgba(34, 197, 94, 0.4)' : 'rgba(59, 130, 246, 0.4)'}`,
                    }}
                  >
                    {membership.issuedBy === 'coach' ? (isFa ? 'تأیید مربی ✦' : 'Coach') : (isFa ? 'خوداظهاری' : 'Self')}
                  </span>
                  <div
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: tierConfig.badgeBg,
                      color: '#FFFFFF',
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                    }}
                  >
                    {isFa ? tierConfig.nameFa : tierConfig.nameEn}
                  </div>
                </div>
              </div>

              {/* Pass Mid: Holographic Microchip & Member ID */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2 }}>
                {/* Metallic smartchip */}
                <div
                  style={{
                    width: 44,
                    height: 32,
                    borderRadius: 6,
                    background: `linear-gradient(135deg, ${tierConfig.chipColor} 0%, #D97706 50%, #92400E 100%)`,
                    border: '1px solid rgba(255,255,255,0.4)',
                    boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4), 0 2px 6px rgba(0,0,0,0.3)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      border: '1px solid rgba(0,0,0,0.2)',
                      borderRadius: 4,
                      margin: 2,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: 0,
                      right: 0,
                      height: 1,
                      background: 'rgba(0,0,0,0.25)',
                    }}
                  />
                </div>

                {/* Locker Number if assigned */}
                {membership.lockerNumber && (
                  <div
                    style={{
                      padding: '4px 10px',
                      background: 'rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(8px)',
                      borderRadius: 8,
                      border: '1px solid rgba(255,255,255,0.12)',
                      fontSize: 11,
                      color: '#E2E8F0',
                    }}
                  >
                    {isFa ? `کمد: ${toPersianDigits(membership.lockerNumber)}` : `Locker: ${membership.lockerNumber}`}
                  </div>
                )}
              </div>

              {/* Pass Bottom Bar: Athlete Name & Validity Dates */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 2 }}>
                <div>
                  <div style={{ fontSize: 10, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {isFa ? 'نام ورزشکار' : 'MEMBER'}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF', marginTop: 2 }}>
                    {athleteName}
                  </div>
                  <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'monospace', letterSpacing: '0.06em', marginTop: 1 }}>
                    {membership.cardCode || membership.memberId}
                  </div>
                </div>

                <div style={{ textAlign: isFa ? 'left' : 'right' }}>
                  <div style={{ fontSize: 10, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {isFa ? 'اعتبار تا' : 'EXPIRES'}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#E2E8F0', marginTop: 2 }}>
                    {formatPersianDateShort(membership.endDate)}
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* BACK FACE: Turnstile QR pass */
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  padding: 8,
                  borderRadius: 12,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                }}
              >
                <QrCanvas value={membership.cardCode || 'BP-8842'} size={110} />
              </div>
              <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.08em' }}>
                {membership.cardCode || 'BP-8842'}
              </div>
              <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>
                {isFa ? 'جهت ورود مقابل اسکنر گیت بگیرید (لمس برای بازگشت)' : 'Scan at turnstile gate (Tap to flip back)'}
              </div>
            </div>
          )}
        </div>

        {/* Quick action buttons under pass */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 10 }}>
          <button
            type="button"
            onClick={() => setCardFlipped(!cardFlipped)}
            className="sub"
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              color: 'var(--purple)',
            }}
          >
            <Icon name="swap" style={{ fontSize: 14 }} />
            <span>{cardFlipped ? (isFa ? 'مشاهده روی کارت' : 'Show Card Front') : (isFa ? 'چرخش و بارکد گیت' : 'Flip to QR Code')}</span>
          </button>

          <span className="muted" style={{ fontSize: 12 }}>·</span>

          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="sub"
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              color: 'var(--purple)',
            }}
          >
            <Icon name="qr" style={{ fontSize: 14 }} />
            <span>{isFa ? 'اسکن بزرگ گیت ورود' : 'Full-size Turnstile QR'}</span>
          </button>
        </div>
      </div>

      {/* Coach Dedicated Note on Gym Card */}
      {membership.coachNote && (
        <div style={{ marginBottom: 20 }}>
          <GymCoachNoteCard membership={membership} />
        </div>
      )}

      {/* 4 BioPad Metric Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        {/* Card 1: Attended Sessions */}
        <div
          className="card green"
          style={{ padding: '16px 14px', cursor: 'pointer' }}
          onClick={openAttendanceModal}
          title={isFa ? 'مشاهده تاریخچه و جزئیات جلسات' : 'View session history'}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
              {isFa ? 'جلسات مصرف‌شده' : 'Attended'}
            </span>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--r-sm)',
                background: 'rgba(34, 197, 94, 0.12)',
                color: 'var(--green)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
              }}
            >
              <Icon name="figureStrength" />
            </div>
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--label)' }}>
              {toPersianDigits(stats.attendedCount)}
            </span>
            <span className="muted" style={{ fontSize: 13 }}>
              {stats.isUnlimited ? (isFa ? 'جلسه' : 'Sessions') : (isFa ? `/ ${toPersianDigits(stats.totalSessions)}` : `/ ${stats.totalSessions}`)}
            </span>
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                flex: 1,
                height: 6,
                background: 'var(--surface-2)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${stats.sessionProgressPct}%`,
                  height: '100%',
                  background: 'var(--green)',
                  borderRadius: 999,
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)' }}>
              {toPersianDigits(stats.sessionProgressPct)}٪
            </span>
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 3, color: 'var(--green)', fontSize: 10, fontWeight: 700 }}>
            <span>{isFa ? 'مشاهده ریز جلسات' : 'View History'}</span>
            <Icon name="chevronLeft" style={{ fontSize: 11 }} />
          </div>
        </div>

        {/* Card 2: Remaining Sessions */}
        <div className="card blue" style={{ padding: '16px 14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
              {isFa ? 'جلسات باقیمانده' : 'Remaining'}
            </span>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--r-sm)',
                background: 'rgba(59, 130, 246, 0.12)',
                color: 'var(--blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
              }}
            >
              <Icon name="clock" />
            </div>
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--label)' }}>
              {stats.isUnlimited ? '∞' : toPersianDigits(stats.remainingSessions)}
            </span>
            <span className="muted" style={{ fontSize: 13 }}>
              {isFa ? 'جلسه معتبر' : 'Available'}
            </span>
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: stats.isExpired ? 'var(--red)' : stats.isExpiringSoon ? 'var(--amber)' : 'var(--blue)',
              }}
            />
            <span style={{ fontSize: 11, color: stats.isExpired ? 'var(--red)' : stats.isExpiringSoon ? 'var(--amber)' : 'var(--label-muted)' }}>
              {stats.isExpired
                ? (isFa ? 'پایان اعتبار دوره' : 'Expired')
                : (isFa ? `${toPersianDigits(stats.daysRemaining)} روز تا انقضا` : `${stats.daysRemaining} days left`)}
            </span>
          </div>
        </div>

        {/* Card 3: Missed / Attendance Consistency */}
        <div className="card amber" style={{ padding: '16px 14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
              {isFa ? 'غیبت و جلسات معوق' : 'Absences'}
            </span>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--r-sm)',
                background: 'rgba(245, 158, 11, 0.12)',
                color: 'var(--amber)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
              }}
            >
              <Icon name="warning" />
            </div>
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--label)' }}>
              {toPersianDigits(stats.missedCount)}
            </span>
            <span className="muted" style={{ fontSize: 13 }}>
              {isFa ? 'جلسه عقب‌افتاده' : 'Behind schedule'}
            </span>
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--label-muted)' }}>
            {isFa
              ? `نرخ پیوستگی: ${toPersianDigits(stats.attendanceRate)}٪`
              : `Consistency: ${stats.attendanceRate}%`}
          </div>
        </div>

        {/* Card 4: Tuition Fee & Status */}
        <div className="card purple" style={{ padding: '16px 14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
              {isFa ? 'شهریه اشتراک' : 'Tuition Fee'}
            </span>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--r-sm)',
                background: 'rgba(168, 85, 247, 0.12)',
                color: 'var(--purple)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
              }}
            >
              <Icon name="medal" />
            </div>
          </div>
          <div style={{ marginTop: 8, fontSize: 17, fontWeight: 800, color: 'var(--label)' }}>
            {formatCurrencyToman(membership.feeAmount, isFa)}
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
            <span
              style={{
                display: 'inline-block',
                padding: '2px 7px',
                borderRadius: 6,
                fontSize: 10,
                fontWeight: 700,
                background: membership.feePaid ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: membership.feePaid ? 'var(--green)' : 'var(--red)',
              }}
            >
              {membership.feePaid ? (isFa ? 'تسویه‌شده ✦' : 'Settled') : (isFa ? 'در انتظار پرداخت' : 'Unpaid')}
            </span>
          </div>
        </div>
      </div>

      {/* All-Time Participation & Club Tenure Section */}
      <div className="card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CardIcon name="figureStrength" tone="purple" size="sm" />
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
                {isFa ? 'آمار کل فعالیت و سابقه عضویت' : 'All-Time Activity & Club Tenure'}
              </h3>
              <div className="muted small" style={{ marginTop: 2 }}>
                {isFa
                  ? `عضویت از ${formatPersianDateShort(allTimeStats.firstJoinDate)} · مجموع تعهد به تمرین`
                  : `Member since ${formatPersianDateShort(allTimeStats.firstJoinDate)} · Lifetime commitment`}
              </div>
            </div>
          </div>
          <div
            style={{
              padding: '3px 8px',
              borderRadius: 999,
              background: 'var(--surface-2)',
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--purple)',
              border: '1px solid var(--sep)',
            }}
          >
            {isFa
              ? `${toPersianDigits(allTimeStats.totalRenewalsCount)} دوره تمدید`
              : `${allTimeStats.totalRenewalsCount} periods`}
          </div>
        </div>

        {/* 4 Lifetime Summary Cells */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 10,
          }}
        >
          {/* Cell 1: Total Gym Sessions */}
          <div
            style={{
              background: 'var(--surface-2)',
              borderRadius: 'var(--r-card)',
              padding: '12px 14px',
              border: '1px solid var(--sep)',
            }}
          >
            <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
              {isFa ? 'کل جلسات تمرین در باشگاه' : 'Lifetime Gym Sessions'}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)' }}>
                {toPersianDigits(allTimeStats.allTimeWorkoutsCount)}
              </span>
              <span className="muted small" style={{ fontSize: 12 }}>
                {isFa ? 'جلسه تمرینی' : 'workouts'}
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
              {isFa
                ? `در ${toPersianDigits(allTimeStats.distinctMonthsCount || 1)} ماه تقویمی فعال`
                : `Across ${allTimeStats.distinctMonthsCount || 1} active months`}
            </div>
          </div>

          {/* Cell 2: Tenure Duration */}
          <div
            style={{
              background: 'var(--surface-2)',
              borderRadius: 'var(--r-card)',
              padding: '12px 14px',
              border: '1px solid var(--sep)',
            }}
          >
            <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
              {isFa ? 'مدت زمان عضویت باشگاه' : 'Membership Tenure'}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)' }}>
                {allTimeStats.tenureMonths >= 1
                  ? toPersianDigits(allTimeStats.tenureMonths)
                  : toPersianDigits(allTimeStats.tenureDays)}
              </span>
              <span className="muted small" style={{ fontSize: 12 }}>
                {allTimeStats.tenureMonths >= 1 ? (isFa ? 'ماه' : 'months') : (isFa ? 'روز' : 'days')}
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
              {isFa
                ? `معادل ${toPersianDigits(allTimeStats.tenureDays)} روز همراهی مستمر`
                : `${allTimeStats.tenureDays} days total`}
            </div>
          </div>

          {/* Cell 3: Monthly Workout Frequency */}
          <div
            style={{
              background: 'var(--surface-2)',
              borderRadius: 'var(--r-card)',
              padding: '12px 14px',
              border: '1px solid var(--sep)',
            }}
          >
            <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
              {isFa ? 'میانگین تمرین ماهانه' : 'Monthly Frequency'}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)' }}>
                {toPersianDigits(allTimeStats.monthlyAvgWorkouts)}
              </span>
              <span className="muted small" style={{ fontSize: 12 }}>
                {isFa ? 'جلسه در ماه' : 'sessions/mo'}
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
              {isFa ? 'سرعت و نظم تمرینی' : 'Workout pace'}
            </div>
          </div>

          {/* Cell 4: Total Fees Invested */}
          <div
            style={{
              background: 'var(--surface-2)',
              borderRadius: 'var(--r-card)',
              padding: '12px 14px',
              border: '1px solid var(--sep)',
            }}
          >
            <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
              {isFa ? 'کل شهریه سرمایه‌گذاری‌شده' : 'Total Tuition Invested'}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                {formatCurrencyToman(allTimeStats.totalInvestedFee, isFa)}
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
              {isFa ? 'مجموع فاکتورهای دوره‌ای' : 'Sum of all subscription fees'}
            </div>
          </div>
        </div>
      </div>

      {/* Membership Badges & Consistency Section */}
      <MembershipBadgesSection
        badges={badgesResult.badges}
        unlockedCount={badgesResult.unlockedCount}
        totalCount={badgesResult.totalCount}
        isFa={isFa}
      />

      {/* Attendance Consistency & Frequency Chart */}
      <div className="card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {isFa ? 'روند حضور در باشگاه (۴ هفته دوره)' : 'Weekly Attendance Consistency'}
            </h3>
            <div className="muted small" style={{ marginTop: 3 }}>
              {isFa
                ? 'توزیع جلسات تمرینی انجام‌شده در دوره اشتراک جاری'
                : 'Workouts logged within current membership cycle'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={openAttendanceModal}
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 'var(--r-sm)',
                background: 'color-mix(in srgb, var(--purple) 15%, transparent)',
                color: 'var(--purple)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="calendar" style={{ fontSize: 12 }} />
              <span>{isFa ? 'ریز جزئیات جلسات' : 'Sessions Log'}</span>
            </button>
            <div style={{ fontSize: 12, color: 'var(--purple)', fontWeight: 600 }}>
              {isFa ? `${toPersianDigits(stats.attendedCount)} جلسه کل` : `${stats.attendedCount} Total`}
            </div>
          </div>
        </div>

        {/* Weekly Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {weeklyAttendance.map(w => {
            const pct = Math.min(100, Math.round((w.count / w.goal) * 100))
            const goalMet = w.count >= w.goal
            return (
              <div key={w.weekIndex} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 68, fontSize: 12, fontWeight: 600, color: 'var(--label)' }}>
                  {w.label}
                </div>
                <div style={{ flex: 1, height: 10, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: goalMet
                        ? 'linear-gradient(90deg, var(--green), #4ADE80)'
                        : 'linear-gradient(90deg, var(--purple), var(--blue))',
                      borderRadius: 999,
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
                <div style={{ minWidth: 64, textAlign: isFa ? 'left' : 'right', fontSize: 12, fontWeight: 700 }}>
                  <span style={{ color: goalMet ? 'var(--green)' : 'var(--label)' }}>
                    {toPersianDigits(w.count)}
                  </span>
                  <span className="muted" style={{ fontSize: 11, fontWeight: 400 }}>
                    {isFa ? ` از ${toPersianDigits(w.goal)}` : ` / ${w.goal}`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Recent Workouts Chip Strip */}
        {stats.attendedWorkouts.length > 0 && (
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--sep)' }}>
            <div className="sub" style={{ fontSize: 11, marginBottom: 8 }}>
              {isFa ? 'تاریخ جلسات ثبت‌شده در این دوره:' : 'Logged sessions in this cycle:'}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {stats.attendedWorkouts.map((w, idx) => (
                <span
                  key={idx}
                  style={{
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: 'var(--surface-2)',
                    fontSize: 11,
                    color: 'var(--label)',
                    border: '1px solid var(--sep)',
                    fontFamily: isFa ? 'inherit' : 'monospace',
                  }}
                >
                  {formatPersianDateShort(w.d)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tuition, Subscription & History Management */}
      <div className="card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {isFa ? 'مدیریت اشتراک و سوابق شهریه' : 'Subscription & Tuition Management'}
            </h3>
            <div className="muted small" style={{ marginTop: 3 }}>
              {isFa ? 'تمدید سریع دوره، فاکتورها و سوابق پرداخت' : 'Renew period, invoices and payment logs'}
            </div>
          </div>
        </div>

        {/* Subscription Info Grid */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-sm)',
            padding: '12px 14px',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'شروع دوره' : 'Start Date'}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
              {formatPersianDateShort(membership.startDate)}
            </div>
          </div>
          <div>
            <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'پایان دوره' : 'End Date'}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
              {formatPersianDateShort(membership.endDate)}
            </div>
          </div>
          <div>
            <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'کمد اختصاصی' : 'Locker'}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
              {membership.lockerNumber ? (isFa ? `شماره ${toPersianDigits(membership.lockerNumber)}` : membership.lockerNumber) : (isFa ? 'تعریف‌نشده' : 'None')}
            </div>
          </div>
          <div>
            <div className="muted small" style={{ fontSize: 11 }}>{isFa ? 'خدمات همراه' : 'Perks'}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
              {membership.notes || (isFa ? 'پکیج پایه' : 'Standard')}
            </div>
          </div>
        </div>

        {/* Action Buttons: Hero CTA #0A090A */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            onClick={() => openRenewModal('renew')}
            style={{
              width: '100%',
              height: 48,
              borderRadius: 'var(--r-card)',
              background: 'var(--action-bg, #0A090A)',
              color: 'var(--action-fg, #FFFFFF)',
              border: 'none',
              fontSize: 15,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
              transition: 'transform 0.15s ease',
            }}
            onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.985)' }}
            onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
          >
            <Icon name="arrowPath" style={{ fontSize: 18 }} />
            <span>{isFa ? 'تمدید دوره اشتراک باشگاه' : 'Renew Gym Membership'}</span>
          </button>

          <button
            type="button"
            onClick={() => openRenewModal('edit')}
            style={{
              width: '100%',
              height: 42,
              borderRadius: 'var(--r-card)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              border: '1px solid var(--sep)',
              fontSize: 13,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: 'pointer',
            }}
          >
            <Icon name="pencil" style={{ fontSize: 16 }} />
            <span>{isFa ? 'ویرایش مشخصات کارت و کمد' : 'Edit Membership Details'}</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteMembership}
            style={{
              width: '100%',
              height: 40,
              borderRadius: 'var(--r-card)',
              background: 'color-mix(in srgb, var(--red) 8%, transparent)',
              color: 'var(--red)',
              border: '1px solid color-mix(in srgb, var(--red) 25%, transparent)',
              fontSize: 12.5,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
              marginTop: 4,
            }}
          >
            <Icon name="trash" style={{ fontSize: 15 }} />
            <span>{isFa ? 'حذف و غیرفعال‌سازی کارت باشگاه' : 'Delete / Deactivate Pass'}</span>
          </button>
        </div>

        {/* Transaction History Table */}
        {Array.isArray(membership.history) && membership.history.length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--sep)' }}>
            <div className="sub" style={{ fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
              {isFa ? 'سوابق پرداخت‌ها و تمدیدهای قبلی' : 'Past Invoices & Renewals'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {membership.history.map(item => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 'var(--r-sm)',
                    background: 'var(--surface-2)',
                    fontSize: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--label)' }}>{item.title}</div>
                    <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                      {formatPersianDateShort(item.date)}
                    </div>
                  </div>
                  <div style={{ textAlign: isFa ? 'left' : 'right' }}>
                    <div style={{ fontWeight: 700, color: 'var(--purple)' }}>
                      {formatCurrencyToman(item.amount, isFa)}
                    </div>
                    <span
                      style={{
                        display: 'inline-block',
                        marginTop: 2,
                        fontSize: 10,
                        color: item.status === 'paid' ? 'var(--green)' : 'var(--amber)',
                        fontWeight: 600,
                      }}
                    >
                      {item.status === 'paid' ? (isFa ? 'تسویه‌شده' : 'Paid') : (isFa ? 'معوق' : 'Pending')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen High-Contrast Turnstile QR Modal */}
      {showQrModal && (
        <div
          onClick={() => setShowQrModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#FFFFFF',
              borderRadius: 24,
              padding: '28px 24px',
              maxWidth: 340,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              color: '#0A090A',
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em', color: '#0F172A' }}>
              {membership.gymName}
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              {isFa ? 'کد اختصاصی ورود به گیت باشگاه' : 'Turnstile Turnstile Entry Pass'}
            </div>

            <div
              style={{
                marginTop: 20,
                padding: 12,
                borderRadius: 16,
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              <QrCanvas value={membership.cardCode || 'BP-8842'} size={210} />
            </div>

            <div style={{ marginTop: 14, fontSize: 16, fontWeight: 800, letterSpacing: '0.08em', color: '#0F172A' }}>
              {membership.cardCode || 'BP-8842'}
            </div>

            <div style={{ fontSize: 11, color: '#64748B', marginTop: 4 }}>
              {isFa ? athleteName : athleteName}
            </div>

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              style={{
                marginTop: 20,
                width: '100%',
                height: 44,
                borderRadius: 14,
                background: '#0A090A',
                color: '#FFFFFF',
                border: 'none',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {isFa ? 'بستن' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
