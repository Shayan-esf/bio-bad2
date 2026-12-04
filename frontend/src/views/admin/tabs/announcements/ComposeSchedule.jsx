import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function ComposeSchedule({
  schedulePreset,
  setSchedulePreset,
  customExpiresAt,
  setCustomExpiresAt,
}) {
  return (
    <>
      {/* Grid 3: Schedule / Time-Limited Settings */}
      <div
        style={{
          padding: 14,
          borderRadius: 12,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="clock" size={16} />
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
              تنظیمات زمان‌بندی و انقضای خودکار
            </span>
          </div>
          <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
            پس از پایان زمان، اعلان خودکار مخفی می‌شود
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11.5, color: 'var(--label-2)', marginBottom: 4 }}>
              مدت اعتبار نمایش
            </label>
            <select
              value={schedulePreset}
              onChange={e => setSchedulePreset(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface)',
                color: 'var(--label)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <option value="permanent">♾️ نامحدود و دائمی (تا حذف دستی)</option>
              <option value="24h">⏱️ ۲۴ ساعت آینده (۱ روز)</option>
              <option value="3d">📅 ۳ روز آینده</option>
              <option value="7d">🗓️ ۷ روز آینده (۱ هفته)</option>
              <option value="custom">✏️ تاریخ و ساعت مشخص...</option>
            </select>
          </div>

          {schedulePreset === 'custom' && (
            <div>
              <label style={{ display: 'block', fontSize: 11.5, color: 'var(--label-2)', marginBottom: 4 }}>
                تاریخ و ساعت پایان انقضا
              </label>
              <PersianDateField clearable
                withTime
                value={customExpiresAt}
                onChange={e => setCustomExpiresAt(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface)',
                  color: 'var(--label)',
                  fontSize: 12,
                }}
                required={schedulePreset === 'custom'}
              />
            </div>
          )}
        </div>
      </div>
    </>
  )
}