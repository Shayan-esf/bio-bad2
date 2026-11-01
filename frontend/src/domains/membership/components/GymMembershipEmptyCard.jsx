import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function GymMembershipEmptyCard({
  isFa,
  nav,
  openRenewModal,
  handleLoadDemo,
  sampleGym,
}) {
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
