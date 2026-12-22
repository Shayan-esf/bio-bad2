import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChallengeAttachmentsSection({
  attachments,
  addAttachment,
  updateAttachment,
  removeAttachment,
  inputStyle,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>فایل‌ها و مستندات ضمیمه چالش</div>
          <div style={{ fontSize: 11, color: 'var(--label-3)' }}>جزوه PDF، اسلایدها یا فایل‌های دانلودی اختصاصی</div>
        </div>
        <button
          type="button"
          onClick={addAttachment}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 10,
            background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
            color: 'var(--acc)',
            border: 'none',
            fontSize: 12,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <Icon name="plus" size={13} />
          <span>افزودن فایل</span>
        </button>
      </div>

      {attachments.length === 0 ? (
        <div style={{ padding: '20px', textAlign: 'center', borderRadius: 12, border: '1.5px dashed var(--sep)', color: 'var(--label-3)', fontSize: 12 }}>
          هنوز فایلی اضافه نشده است. با دکمه بالا می‌توانید جزوه یا لینک اضافه کنید.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {attachments.map((att, index) => (
            <div key={att.id || index} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
                  فایل {toPersianDigits(index + 1)}: {att.title || 'بدون عنوان'}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--label-3)', cursor: 'pointer', padding: 4 }}
                >
                  <Icon name="xmark" size={14} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px', gap: 8 }}>
                <input
                  type="text"
                  placeholder="عنوان فایل (مثال: جزوه راهنمای چالش.pdf)"
                  value={att.title}
                  onChange={e => updateAttachment(index, { title: e.target.value })}
                  style={inputStyle}
                />
                <select
                  value={att.type || 'pdf'}
                  onChange={e => updateAttachment(index, { type: e.target.value })}
                  style={inputStyle}
                >
                  <option value="pdf">PDF (جزوه)</option>
                  <option value="doc">Word / سند</option>
                  <option value="zip">ZIP (فشرده)</option>
                  <option value="link">لینک خارجی</option>
                </select>
              </div>

              <input
                type="url"
                dir="ltr"
                placeholder="https://... لینک مستقیم دانلود فایل"
                value={att.url}
                onChange={e => updateAttachment(index, { url: e.target.value })}
                style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
              />

              <input
                type="text"
                placeholder="توضیح کوتاه درباره این فایل (اختیاری)"
                value={att.description || ''}
                onChange={e => updateAttachment(index, { description: e.target.value })}
                style={inputStyle}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
