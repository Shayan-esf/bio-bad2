import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function ComposeDelivery({
  ctaText,
  setCtaText,
  ctaUrl,
  setCtaUrl,
  sendPush,
  setSendPush,
  audienceLabels,
  targetAudience,
  submitting,
}) {
  return (
    <>
      {/* Action Button / CTA Settings */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            عنوان دکمه اقدام / لینک (اختیاری)
          </label>
          <input
            type="text"
            value={ctaText}
            onChange={e => setCtaText(e.target.value)}
            placeholder="مثال: ارتقا به پلاس، مشاهده تخفیف"
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 11,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12.5,
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            لینک یا مسیر مقصد دکمه (URL / Route)
          </label>
          <input
            type="text"
            value={ctaUrl}
            onChange={e => setCtaUrl(e.target.value)}
            placeholder="مثال: #/settings/subscription یا https://..."
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 11,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12.5,
              direction: 'ltr',
              textAlign: 'left',
            }}
          />
        </div>
      </div>

      {/* Web-Push Checkbox */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '13px 16px',
          borderRadius: 13,
          background: 'color-mix(in srgb, var(--acc) 10%, transparent)',
          border: '1px solid color-mix(in srgb, var(--acc) 25%, transparent)',
        }}
      >
        <input
          type="checkbox"
          id="sendPushCheck"
          checked={sendPush}
          onChange={e => setSendPush(e.target.checked)}
          style={{ width: 19, height: 19, cursor: 'pointer' }}
        />
        <label htmlFor="sendPushCheck" style={{ fontSize: 12.8, fontWeight: 700, color: 'var(--label)', cursor: 'pointer', lineHeight: 1.5 }}>
          ارسال وب‌پوش نوتیفیکیشن لحظه‌ای (Web-Push) به گوشی و دسکتاپ گروه «{audienceLabels[targetAudience]}»
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn primary"
        style={{
          padding: '13px 20px',
          borderRadius: 13,
          fontWeight: 800,
          fontSize: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          cursor: submitting ? 'wait' : 'pointer',
          boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 28%, transparent)',
        }}
      >
        <Icon name="rocket" size={18} />
        <span>{submitting ? 'درحال ثبت و مخابره اعلان...' : 'انتشار رسمی اعلان و ارسال به کاربران'}</span>
      </button>
    </>
  )
}