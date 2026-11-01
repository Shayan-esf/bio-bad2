import Icon from '@shared/ui/Icon.jsx'
import QrCanvas from '@shared/ui/qr/QrCanvas.jsx'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'

export default function MembershipCardHero({
  membership,
  tierConfig,
  cardFlipped,
  setCardFlipped,
  setShowQrModal,
  athleteName,
  isFa,
}) {
  return (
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
  )
}
