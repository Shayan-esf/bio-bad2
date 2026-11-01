import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function UsersEmptyState({ search = '', onClearSearch }) {
  return (
    <div className="adm-empty" style={{ textAlign: 'center', padding: '40px 16px' }}>
      <Icon name="users" size={32} style={{ color: 'var(--label-3)', opacity: 0.5, marginBottom: 8 }} />
      <div style={{ fontWeight: 700, color: 'var(--label-2)' }}>کاربری با این مشخصات یافت نشد.</div>
      {search && (
        <button
          type="button"
          className="btn"
          onClick={() => onClearSearch?.()}
          style={{ marginTop: 10, fontSize: 12 }}
        >
          پاک کردن عبارت جستجو
        </button>
      )}
    </div>
  )
}
