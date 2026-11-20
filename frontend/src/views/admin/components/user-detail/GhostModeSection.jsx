import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function GhostModeSection({
  showGhostSheet,
  setShowGhostSheet,
  ghostReason,
  setGhostReasonState,
  ghosting,
  handleStartGhostMode,
}) {
  return (
    <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 12, background: 'color-mix(in srgb, #8b5cf6 8%, var(--surface-2))', border: '1px solid color-mix(in srgb, #8b5cf6 30%, var(--sep))' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: '#8b5cf6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="ghost" size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>ورود به حساب (Ghost Mode)</div>
            <div style={{ fontSize: 10.5, color: 'var(--label-2)' }}>مشاهده محیط اپلیکیشن مانند کاربر · کاملاً فقط‌خواندنی</div>
          </div>
        </div>
      </div>

      {showGhostSheet ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)' }}>
            دلیل ورود به حساب کاربر (ثبت در Audit Log امنیتی):
          </label>
          <input
            type="text"
            value={ghostReason}
            onChange={e => setGhostReasonState(e.target.value)}
            placeholder="مثال: بررسی باگ ثبت ست‌ها در تمرین..."
            style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 16, minHeight: 48, color: 'var(--label)' }}
          />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['بررسی باگ کاربر', 'تست برنامه تمرینی', 'مشکل در سینک', 'پشتیبانی فنی'].map(r => {
              const picked = ghostReason === r
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setGhostReasonState(r)}
                  aria-pressed={picked}
                  style={{ minHeight: 44, fontSize: 12.5, fontWeight: picked ? 800 : 600, padding: '9px 13px', borderRadius: 10, border: `1px solid ${picked ? '#8b5cf6' : 'var(--sep)'}`, background: picked ? 'color-mix(in srgb, #8b5cf6 16%, var(--surface))' : 'var(--surface)', cursor: 'pointer', color: picked ? '#8b5cf6' : 'var(--label-2)' }}
                >
                  {r}
                </button>
              )
            })}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn primary"
              disabled={ghosting}
              onClick={handleStartGhostMode}
              style={{ flex: '2 1 170px', minHeight: 48, fontSize: 14, background: '#8b5cf6', borderColor: '#8b5cf6', padding: '12px 16px' }}
            >
              {ghosting ? 'درحال ورود...' : 'تایید و ورود به عنوان کاربر'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setShowGhostSheet(false)}
              style={{ flex: '1 1 100px', minHeight: 48, fontSize: 14, padding: '12px 14px' }}
            >
              انصراف
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn"
          onClick={() => setShowGhostSheet(true)}
          style={{ width: '100%', minHeight: 48, fontSize: 14, fontWeight: 700, border: '1px solid color-mix(in srgb, #8b5cf6 40%, var(--sep))', color: '#8b5cf6' }}
        >
          ورود به عنوان این کاربر (فقط‌خواندنی)
        </button>
      )}
    </div>
  )
}