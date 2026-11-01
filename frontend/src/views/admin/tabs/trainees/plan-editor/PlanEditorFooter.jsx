import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function PlanEditorFooter({ changeNotes, onChangeNotes, onClose, onSave }) {
  return (
    <div
      style={{
        padding: '14px 20px',
        borderTop: '1px solid var(--sep)',
        background: 'var(--surface-2)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          یادداشت این تغییر برای تاریخچه برنامه (Changelog Notes):
        </label>
        <input
          type="text"
          value={changeNotes}
          onChange={e => onChangeNotes(e.target.value)}
          placeholder="مثال: فاز دوم هایپرتروفی با افزایش ست‌های بالاسینه و تغییر رژیم به ۲۶۰۰ کالری..."
          style={{
            width: '100%',
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            fontSize: 12,
            color: 'var(--label)',
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
        <button
          type="button"
          className="btn"
          onClick={onClose}
          style={{ fontSize: 12, padding: '7px 16px' }}
        >
          انصراف
        </button>

        <button
          type="button"
          className="btn primary"
          onClick={onSave}
          style={{ fontSize: 12, padding: '7px 20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Icon name="check" size={14} />
          <span>ثبت و ابلاغ نسخه جدید برنامه به شاگرد</span>
        </button>
      </div>
    </div>
  )
}
