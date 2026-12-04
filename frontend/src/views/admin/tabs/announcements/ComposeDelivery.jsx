import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function ComposeDelivery({
  ctaText,
  setCtaText,
  ctaUrl,
  setCtaUrl,
  sendPush,
  setSendPush,
  canSendPush,
  pushControls,
  category,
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

      {/* Delivery */}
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
          checked={canSendPush && sendPush}
          disabled={!canSendPush || submitting}
          onChange={e => setSendPush(e.target.checked)}
          style={{ width: 19, height: 19, cursor: 'pointer' }}
        />
        <label htmlFor="sendPushCheck" style={{ fontSize: 12.8, fontWeight: 700, color: 'var(--label)', cursor: 'pointer', lineHeight: 1.5 }}>
          <span>{canSendPush
            ? `ارسال پوش به گروه «${audienceLabels[targetAudience]}»`
            : 'نمایش این پیام در صندوق اعلان‌های اپ'}</span>
          <small className="block font-normal text-[var(--label-2)]">{category === 'promo'
            ? 'ویژه کاربران داوطلب، با سقف مشترک یک پیشنهاد یا یادآوری بازگشت در هفته.'
            : canSendPush ? 'ساعت سکوت و سقف ارسال هر حساب اعمال می‌شود.'
              : 'پوش برای هشدار فوری، اختلال سرویس یا پیشنهاد ویژه در دسترس است.'}</small>
        </label>
      </div>

      {sendPush && canSendPush && pushControls && (
        <fieldset className="grid gap-3">
          <label className="grid gap-1 text-sm">
            زمان ارسال پوش
            <input type="datetime-local" value={pushControls.pushAt} onChange={event => pushControls.setPushAt(event.target.value)} />
            <small>برای ارسال فوری خالی بگذار. این زمان فقط برای پوش است.</small>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={pushControls.pushChecking} onClick={() => pushControls.inspectPush('preview')}>برآورد مخاطبان</button>
            <button type="button" className="btn" disabled={pushControls.pushChecking} onClick={() => pushControls.inspectPush('test')}>آزمایش روی گوشی من</button>
          </div>
          <p role="status" className="text-sm">{pushControls.pushFeedback}</p>
        </fieldset>
      )}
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