import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AiTestResultBox({ testResult }) {
  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: 12,
        background: testResult.ok ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
        border: `1.5px solid ${testResult.ok ? '#059669' : '#dc2626'}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 13, color: testResult.ok ? '#059669' : '#dc2626' }}>
          <Icon name={testResult.ok ? 'check' : 'warning'} size={16} />
          <span>{testResult.ok ? 'اتصال با موفقیت برقرار شد!' : 'خطا در ارتباط با ارائه‌دهنده'}</span>
        </div>
        {testResult.latencyMs && (
          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)' }}>
            پینگ: {toPersianDigits(testResult.latencyMs)} میلی‌ثانیه
          </span>
        )}
      </div>

      <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.5 }}>
        {testResult.ok ? (
          <>
            <strong>پاسخ نمونه:</strong> «{testResult.reply}»
            {testResult.model && <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>مدل گزارش‌شده: {testResult.model}</div>}
          </>
        ) : (
          testResult.error
        )}
      </div>
    </div>
  )
}
