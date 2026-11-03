import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function UsersToolbar({
  filteredCount = 0,
  counts = {},
  filter = 'all',
  onFilterChange,
  search = '',
  onSearchChange,
  onCreateClick,
}) {
  return (
    <div className="card" style={{ margin: 0, padding: '18px 20px' }}>
      <div className="row between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>فهرست کل کاربران</span>
            <span className="adm-pill acc">{toPersianDigits(filteredCount)} کاربر</span>
          </h2>
          <div className="adm-lead" style={{ margin: '4px 0 0' }}>
            مدیریت حساب‌های کاربری، صدور اشتراک، ارتقا به مدیر، تنظیم رمزعبور، مسدودسازی موقت یا حذف حساب.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' }}>
          {/* Create New User Button */}
          <button
            type="button"
            className="btn primary"
            onClick={() => onCreateClick?.()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Icon name="plus" size={15} />
            <span>کاربر جدید</span>
          </button>

          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 0, maxWidth: '100%' }}>
            <input
              type="text"
              value={search}
              onChange={e => onSearchChange?.(e.target.value)}
              placeholder="جستجوی نام، ایمیل یا شناسه..."
              className="adm-search-input"
              style={{ width: '100%', paddingInlineStart: 34 }}
            />
            <Icon
              name="search"
              size={15}
              style={{
                position: 'absolute',
                insetInlineStart: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--label-3)',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                style={{
                  position: 'absolute',
                  insetInlineEnd: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--label-3)',
                  cursor: 'pointer',
                  padding: 2,
                }}
              >
                <Icon name="x" size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="chips" style={{ margin: 0, overflowX: 'auto', paddingBottom: 4 }}>
        <button
          type="button"
          className={`chip ${filter === 'all' ? 'on' : ''}`}
          onClick={() => onFilterChange?.('all')}
        >
          همه کاربران ({toPersianDigits(counts.all)})
        </button>
        <button
          type="button"
          className={`chip ${filter === 'live' ? 'on' : ''}`}
          onClick={() => onFilterChange?.('live')}
        >
          درحال تمرین هم‌اکنون ({toPersianDigits(counts.live)})
        </button>
        <button
          type="button"
          className={`chip ${filter === 'active' ? 'on' : ''}`}
          onClick={() => onFilterChange?.('active')}
        >
          فعال هفته اخیر ({toPersianDigits(counts.active)})
        </button>
        <button
          type="button"
          className={`chip ${filter === 'pro' ? 'on' : ''}`}
          onClick={() => onFilterChange?.('pro')}
        >
          اشتراک Pro ({toPersianDigits(counts.pro)})
        </button>
        <button
          type="button"
          className={`chip ${filter === 'coach' ? 'on' : ''}`}
          onClick={() => onFilterChange?.('coach')}
        >
          اشتراک مربی ({toPersianDigits(counts.coach)})
        </button>
        <button
          type="button"
          className={`chip ${filter === 'admin' ? 'on' : ''}`}
          onClick={() => onFilterChange?.('admin')}
        >
          مدیران ({toPersianDigits(counts.admin)})
        </button>
        <button
          type="button"
          className={`chip ${filter === 'disabled' ? 'on' : ''}`}
          onClick={() => onFilterChange?.('disabled')}
        >
          مسدودشده ({toPersianDigits(counts.disabled)})
        </button>
      </div>
    </div>
  )
}
