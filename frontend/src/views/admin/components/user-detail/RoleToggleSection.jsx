import React from 'react'

export default function RoleToggleSection({ u, handleToggleAdmin }) {
  return (
    <div style={{ marginTop: 12 }}>
      <button
        type="button"
        className="btn"
        onClick={handleToggleAdmin}
        style={{ width: '100%', fontSize: 12, border: '1px solid var(--sep)' }}
      >
        {u.admin ? 'سلب دسترسی مدیر سیستم' : 'ارتقا به مدیر سیستم (Super Admin)'}
      </button>
    </div>
  )
}