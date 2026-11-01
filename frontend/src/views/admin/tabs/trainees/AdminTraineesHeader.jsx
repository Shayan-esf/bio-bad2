import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

// Title banner: icon, heading, subtitle and the refresh button.
export default function AdminTraineesHeader({ loading, onRefresh }) {
  return (
    <div
      style={{
        padding: '18px 22px',
        borderRadius: 16,
        background: 'var(--surface)',
        border: '1px solid var(--sep)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 14,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #0284c7, #6366f1)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)',
          }}
        >
          <Icon name="clipboard" size={22} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: 'var(--label)' }}>
            مدیریت و پایش برنامه‌های شاگردان (Trainees & Programs Hub)
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--label-2)' }}>
            پیگیری پیشرفت دوره‌ها، هشدار انقضای برنامه، مقایسه نسخه‌ها و به‌روزرسانی مستقیم روتین‌ها
          </p>
        </div>
      </div>

      <button
        type="button"
        className="btn"
        onClick={onRefresh}
        disabled={loading}
        style={{ fontSize: 12, padding: '7px 14px', display: 'flex', alignItems: 'center', gap: 6 }}
      >
        <Icon name="reset" size={14} />
        <span>{loading ? 'در حال دریافت...' : 'تازه‌سازی اطلاعات'}</span>
      </button>
    </div>
  )
}
