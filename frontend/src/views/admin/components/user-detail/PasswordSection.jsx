import React from 'react'

export default function PasswordSection({
  newPassword,
  setNewPassword,
  savingPw,
  handleSetDirectPassword,
}) {
  return (
    <div style={{ marginTop: 12, padding: '14px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>
        تنظیم مستقیم رمز عبور جدید
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
        <input
          type="password"
          placeholder="حداقل ۶ کاراکتر..."
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12, direction: 'ltr' }}
        />
        <button type="button" className="btn" onClick={handleSetDirectPassword} disabled={savingPw || !newPassword} style={{ padding: '7px 14px', fontSize: 12 }}>
          {savingPw ? 'ثبت...' : 'تعیین رمز'}
        </button>
      </div>
    </div>
  )
}