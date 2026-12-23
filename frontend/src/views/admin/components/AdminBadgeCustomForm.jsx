import { BADGE_STYLES, BADGE_EFFECTS } from '@domains/badges/lib/exclusiveBadges.js'

const ICON_CHOICES = [
  { id: 'crown', label: 'تاج سلطنتی', emoji: '👑' },
  { id: 'gem', label: 'الماس', emoji: '💎' },
  { id: 'flame', label: 'آتش و گدازه', emoji: '🔥' },
  { id: 'bolt', label: 'صاعقه انرژی', emoji: '⚡' },
  { id: 'trophy', label: 'جام قهرمانی', emoji: '🏆' },
  { id: 'shield', label: 'سپر پولادین', emoji: '🛡️' },
  { id: 'star', label: 'ستاره درخشان', emoji: '🌟' },
  { id: 'medal', label: 'مدال طلا', emoji: '🎖️' },
  { id: 'arm', label: 'بازوی عضلانی', emoji: '🦾' },
  { id: 'heart', label: 'قلب و تندرستی', emoji: '❤️' },
  { id: 'sparkles', label: 'پرتوهای کیهانی', emoji: '✨' },
]

export default function AdminBadgeCustomForm({
  customTitle,
  setCustomTitle,
  customIcon,
  setCustomIcon,
  customStyle,
  setCustomStyle,
  customEffect,
  setCustomEffect,
  customDesc,
  setCustomDesc,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
          عنوان اختصاصی نشان
        </label>
        <input
          type="text"
          placeholder="مثال: فاتح رکوردهای سینه، سفیر انرژی، استاد کالیستنیکس..."
          value={customTitle}
          onChange={e => setCustomTitle(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            fontSize: 12.5,
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
          انتخاب نماد و آیکون
        </label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {ICON_CHOICES.map(ic => {
            const isSel = customIcon === ic.id
            return (
              <button
                key={ic.id}
                type="button"
                onClick={() => setCustomIcon(ic.id)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  background: isSel ? 'var(--surface)' : 'var(--surface-2)',
                  border: isSel ? '2px solid #f59e0b' : '1px solid var(--sep)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11.5,
                  fontWeight: isSel ? 800 : 600,
                  color: isSel ? '#f59e0b' : 'var(--label-2)',
                }}
              >
                <span style={{ fontSize: 16 }}>{ic.emoji}</span>
                <span>{ic.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
          تم بصری و جلوه متالیک ({Object.keys(BADGE_STYLES).length} تم لوکس)
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {Object.entries(BADGE_STYLES).map(([k, s]) => {
            const isSel = customStyle === k
            return (
              <button
                key={k}
                type="button"
                onClick={() => setCustomStyle(k)}
                style={{
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: isSel ? `2px solid ${s.textColor}` : '1px solid var(--sep)',
                  background: s.background,
                  color: s.textColor,
                  fontWeight: isSel ? 800 : 600,
                  fontSize: 11,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: isSel ? `0 0 10px ${s.glowColor}` : 'none',
                }}
              >
                <span>{s.name.split(' (')[0]}</span>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: s.textColor,
                    boxShadow: `0 0 6px ${s.textColor}`,
                    display: 'inline-block',
                  }}
                />
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
          جلوه پویایی و انیمیشن
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {BADGE_EFFECTS.map(fx => {
            const isSel = customEffect === fx.id
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => setCustomEffect(fx.id)}
                style={{
                  padding: '7px 10px',
                  borderRadius: 8,
                  border: isSel ? '2px solid #f59e0b' : '1px solid var(--sep)',
                  background: isSel ? 'color-mix(in srgb, #f59e0b 10%, var(--surface))' : 'var(--surface-2)',
                  color: isSel ? '#f59e0b' : 'var(--label-2)',
                  cursor: 'pointer',
                  textAlign: 'right',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 800 }}>{fx.label}</span>
                <span style={{ fontSize: 9.5, color: 'var(--label-3)' }}>{fx.desc}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
          متن تقدیرنامه و پیام اختصاصی به کاربر
        </label>
        <textarea
          rows={2}
          placeholder="مثال: اعطا شده بابت دستیابی به رکورد ۲۰۰ کیلوگرم اسکات و نظم بی‌نظیر تمرینی در بیو پاد."
          value={customDesc}
          onChange={e => setCustomDesc(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            fontSize: 12,
            lineHeight: 1.5,
          }}
        />
      </div>
    </div>
  )
}
