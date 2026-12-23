import Icon from '@shared/ui/Icon.jsx'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'

export default function AdminBadgeSimulator({
  user,
  draftBadge,
  previewTheme,
  setPreviewTheme,
  testModalTrigger,
  setTestModalTrigger,
}) {
  return (
    <div
      style={{
        padding: '16px',
        borderRadius: 18,
        background: previewTheme === 'dark' ? '#0e0e12' : '#f8fafc',
        color: previewTheme === 'dark' ? '#ffffff' : '#0f172a',
        border: '2px solid color-mix(in srgb, #f59e0b 45%, var(--sep, rgba(255,255,255,0.15)))',
        marginBottom: 16,
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
        position: 'relative',
        transition: 'background 0.2s ease, color 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 8px #10b981',
              display: 'inline-block',
            }}
          />
          <span style={{ fontSize: 11, fontWeight: 800, color: previewTheme === 'dark' ? '#a1a1aa' : '#64748b' }}>
            دموی تعاملی و زنده (Live Demo)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={() => setPreviewTheme(previewTheme === 'dark' ? 'light' : 'dark')}
            style={{
              fontSize: 11,
              padding: '3px 9px',
              borderRadius: 999,
              border: '1px solid var(--sep)',
              background: previewTheme === 'dark' ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
              color: previewTheme === 'dark' ? '#fff' : '#0f172a',
              cursor: 'pointer',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
            title="تغییر تم پیش‌نمایش بین تیره و روشن"
          >
            <span>{previewTheme === 'dark' ? '🌙 تم تیره' : '☀️ تم روشن'}</span>
          </button>
        </div>
      </div>

      <div
        style={{
          padding: '12px 14px',
          borderRadius: 14,
          background: previewTheme === 'dark' ? 'rgba(255,255,255,0.04)' : '#ffffff',
          border: previewTheme === 'dark' ? '1px solid rgba(255,255,255,0.06)' : '1px solid #e2e8f0',
          boxShadow: previewTheme === 'dark' ? 'none' : '0 2px 8px rgba(0,0,0,0.04)',
          marginBottom: 10,
        }}
      >
        <div style={{ fontSize: 10, color: previewTheme === 'dark' ? '#71717a' : '#94a3b8', marginBottom: 4 }}>
          نمای واقعی در بالای صفحه «امروز» (هدر اصلی):
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <img src="/biopod_mark.svg" alt="" width={24} height={24} style={{ flexShrink: 0 }} />
          <span
            style={{
              fontSize: 17,
              fontWeight: 900,
              color: previewTheme === 'dark' ? '#ffffff' : '#0f172a',
              letterSpacing: '-0.02em',
            }}
          >
            سلام {user?.name || 'ورزشکار'}
          </span>
          <UserExclusiveBadge
            key={`demo-today-${testModalTrigger}`}
            badge={draftBadge}
            size="md"
            interactive={true}
          />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          borderRadius: 10,
          background: previewTheme === 'dark' ? 'rgba(255,255,255,0.02)' : '#f1f5f9',
          fontSize: 11.5,
        }}
      >
        <span style={{ color: previewTheme === 'dark' ? '#a1a1aa' : '#64748b' }}>
          نمای مینیاتوری در جدول مدیریت کاربران:
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontWeight: 700, color: previewTheme === 'dark' ? '#ffffff' : '#0f172a' }}>{user?.name}</span>
          <UserExclusiveBadge
            key={`demo-table-${testModalTrigger}`}
            badge={draftBadge}
            size="sm"
            interactive={true}
          />
        </div>
      </div>

      <div style={{ marginTop: 10, textAlign: 'center' }}>
        <button
          type="button"
          onClick={() => setTestModalTrigger(t => t + 1)}
          style={{
            padding: '5px 12px',
            borderRadius: 8,
            border: '1px dashed color-mix(in srgb, #f59e0b 60%, var(--sep))',
            background: 'transparent',
            color: '#f59e0b',
            fontSize: 11.5,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Icon name="sparkles" size={13} />
          <span>برای تست مودال تقدیرنامه، روی بج بالا کلیک کنید 👆</span>
        </button>
      </div>
    </div>
  )
}
