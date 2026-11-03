import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function PlanComparisonHeader({ trainee, onClose }) {
  return (
    <div
      style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--sep)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--surface-2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="chart" size={18} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
            موتور مقایسه هوشمند برنامه و نسخه‌ها
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--label-2)' }}>
            شاگرد: {trainee?.name} • مقایسه تحلیلی حجم، تعادل عضلانی و ماکروها
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          border: '1px solid var(--sep)',
          background: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: 'var(--label-2)',
        }}
      >
        <Icon name="x" size={16} />
      </button>
    </div>
  )
}