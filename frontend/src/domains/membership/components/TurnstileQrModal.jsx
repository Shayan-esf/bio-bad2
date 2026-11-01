import QrCanvas from '@shared/ui/qr/QrCanvas.jsx'

export default function TurnstileQrModal({
  show,
  onClose,
  gymName,
  cardCode = 'BP-8842',
  athleteName,
  isFa,
}) {
  if (!show) return null

  return (
    <div
      onClick={onClose}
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
          {gymName}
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
          <QrCanvas value={cardCode} size={210} />
        </div>

        <div style={{ marginTop: 14, fontSize: 16, fontWeight: 800, letterSpacing: '0.08em', color: '#0F172A' }}>
          {cardCode}
        </div>

        <div style={{ fontSize: 11, color: '#64748B', marginTop: 4 }}>
          {athleteName}
        </div>

        <button
          type="button"
          onClick={onClose}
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
  )
}
