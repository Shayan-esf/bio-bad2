import Icon from '@shared/ui/Icon.jsx'

export function ChallengeFormMetaTail({ form, set, inputStyle }) {
  return (
    <>
      <div>
        <label className="adm-field-label">برچسب‌های کوچک (با ویرگول جدا کنید)</label>
        <input
          type="text"
          placeholder="مثال: HIIT، چربی‌سوزی، شکم و پهلو"
          value={form.tags}
          onChange={e => set('tags', e.target.value)}
          style={inputStyle}
        />
      </div>

      <div>
        <label className="adm-field-label">نکات برجسته چالش (هر خط یک نکته)</label>
        <textarea
          rows={3}
          placeholder={'۴ جلسه در هفته، جلسات ۳۵ دقیقه‌ای\nترکیب حرکات قدرتی با فواصل استراحت کوتاه'}
          value={form.highlights}
          onChange={e => set('highlights', e.target.value)}
          style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.8 }}
        />
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 14px',
        borderRadius: 10,
        background: 'var(--surface-2)',
        border: '1px solid var(--sep)',
      }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>نمایش در اپلیکیشن</div>
          <div style={{ fontSize: 11, color: 'var(--label-3)' }}>چالش‌های غیرفعال در کاروسل صفحه امروز دیده نمی‌شوند</div>
        </div>
        <input
          type="checkbox"
          checked={form.active}
          onChange={e => set('active', e.target.checked)}
          style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--acc)' }}
        />
      </div>
    </>
  )
}

export function ChallengeFormFooter({ onClose, saving, isEdit }) {
  return (
    <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
      <button
        type="button"
        onClick={onClose}
        style={{
          flex: 1,
          padding: '11px',
          borderRadius: 12,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          color: 'var(--label)',
          fontSize: 13,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        انصراف
      </button>
      <button
        type="submit"
        disabled={saving}
        style={{
          flex: 2,
          padding: '11px',
          borderRadius: 12,
          background: 'var(--acc)',
          color: 'var(--on-acc)',
          border: 'none',
          fontSize: 13,
          fontWeight: 800,
          cursor: saving ? 'wait' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        <Icon name="check" size={15} />
        <span>{saving ? 'در حال ثبت...' : (isEdit ? 'ذخیره تغییرات' : 'ایجاد چالش')}</span>
      </button>
    </div>
  )
}
