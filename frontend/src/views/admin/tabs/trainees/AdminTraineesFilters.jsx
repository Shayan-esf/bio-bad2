import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

// Search + coach / tier / status dropdowns for the trainees table.
export default function AdminTraineesFilters({
  search,
  onSearchChange,
  coachFilter,
  onCoachFilterChange,
  coaches = [],
  tierFilter,
  onTierFilterChange,
  statusFilter,
  onStatusFilterChange,
}) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      style={{
        padding: '14px 18px',
        borderRadius: 14,
        background: 'var(--surface)',
        border: '1px solid var(--sep)',
        alignItems: 'center',
      }}
    >
      {/* Search */}
      <div className="sm:col-span-2" style={{ position: 'relative' }}>
        <input
          type="text"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="جستجوی نام شاگرد، تلفن، نام برنامه، هدف..."
          style={{
            width: '100%',
            padding: '8px 12px 8px 34px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            color: 'var(--label)',
            outline: 'none',
          }}
        />
        <div style={{ position: 'absolute', top: '50%', left: 10, transform: 'translateY(-50%)', color: 'var(--label-3)' }}>
          <Icon name="search" size={15} />
        </div>
      </div>

      {/* Coach Filter */}
      <div>
        <select
          value={coachFilter}
          onChange={e => onCoachFilterChange(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--label)',
          }}
        >
          <option value="all">تمام مربیان</option>
          <option value="independent">شاگردان بدون مربی</option>
          {coaches.map(c => (
            <option key={c.id} value={c.id}>
              مربی: {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tier Filter */}
      <div>
        <select
          value={tierFilter}
          onChange={e => onTierFilterChange(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--label)',
          }}
        >
          <option value="all">همه سطوح عضویت</option>
          <option value="private">شاگرد خصوصی VIP</option>
          <option value="semi_private">شاگرد نیمه‌خصوصی</option>
        </select>
      </div>

      {/* Status Filter Dropdown */}
      <div>
        <select
          value={statusFilter}
          onChange={e => onStatusFilterChange(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--label)',
          }}
        >
          <option value="all">همه وضعیت‌های برنامه</option>
          <option value="needs_renewal">نیازمند به‌روزرسانی (≤۷ روز)</option>
          <option value="active">برنامه فعال و معتبر</option>
          <option value="expired">دوره منقضی شده</option>
          <option value="pending_checkin">ارزیابی معلق</option>
          <option value="at_risk">در خطر ریزش / غیبت بالا</option>
        </select>
      </div>
    </div>
  )
}
