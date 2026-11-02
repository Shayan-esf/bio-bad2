import React from 'react'

export default function AiQuotaSettings({
  maxTokens, setMaxTokens, dailyCap, setDailyCap, temperature, setTemperature,
  allowGuestAi, setAllowGuestAi, onSave,
}) {
  return (
    <div className="card" style={{ margin: 0, padding: 22 }}>
      <h3 style={{ margin: '0 0 14px', fontSize: 16 }}>تنظیمات سقف مصرف و سیاست‌های هوش مصنوعی</h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            حداکثر طول پاسخ (Max Tokens)
          </label>
          <select
            value={maxTokens}
            onChange={e => setMaxTokens(Number(e.target.value))}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          >
            <option value="1024">۱۰۲۴ توکن (پاسخ‌های کوتاه و سریع)</option>
            <option value="2048">۲۰۴۸ توکن (پیش‌فرض متوازن)</option>
            <option value="4096">۴۰۹۶ توکن (تحلیل‌های بسیار مفصل)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            سقف پیام روزانه هر کاربر
          </label>
          <select
            value={dailyCap}
            onChange={e => setDailyCap(Number(e.target.value))}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          >
            <option value="20">۲۰ پیام در روز</option>
            <option value="50">۵۰ پیام در روز (پیش‌فرض)</option>
            <option value="100">۱۰۰ پیام در روز</option>
            <option value="0">نامحدود (بدون سقف)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            دمای پاسخ (Temperature)
          </label>
          <select
            value={temperature}
            onChange={e => setTemperature(Number(e.target.value))}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          >
            <option value="0.2">۰.۲ (بسیار دقیق و متمرکز بر مقالات)</option>
            <option value="0.7">۰.۷ (تعادل بهینه بین دانش و لحن دوستانه)</option>
            <option value="1.0">۱.۰ (پاسخ‌های خلاقانه و متنوع)</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 14, marginTop: 16 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
          <input
            type="checkbox"
            checked={allowGuestAi}
            onChange={e => setAllowGuestAi(e.target.checked)}
          />
          <span>اجازه استفاده آزمایشی از هوش مصنوعی برای کاربران رایگان و مهمان</span>
        </label>

        <button
          type="button"
          onClick={() => onSave(false)}
          className="btn"
          style={{ padding: '8px 16px', borderRadius: 10, fontSize: 12.5, fontWeight: 700 }}
        >
          ذخیره سقف و سیاست‌ها
        </button>
      </div>
    </div>
  )
}
