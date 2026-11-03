import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function CaffeineBedtimeImpact({ isFa, impact, totalDose }) {
  return (
    <div
      style={{
        padding: '10px 14px',
        borderRadius: 12,
        background: impact.isSafe ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
        border: `1px solid ${impact.isSafe ? '#059669' : '#d97706'}33`,
        marginBottom: 18,
        fontSize: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <Icon
        name={impact.isSafe ? 'target' : 'flame'}
        style={{ fontSize: 18, color: impact.isSafe ? '#059669' : '#d97706', flexShrink: 0 }}
      />
      <div style={{ color: 'var(--label)', lineHeight: 1.5 }}>
        {isFa
          ? `کل دوز: ${toPersianDigits(totalDose)} mg · در زمان خواب حدود ${toPersianDigits(impact.totalAtBed)} mg باقی می‌ماند (${impact.isSafe ? 'خواب ایمن' : 'تأخیر در خواب'}).`
          : `Total ${totalDose}mg · ~${impact.totalAtBed}mg at bedtime (${impact.isSafe ? 'Sleep Safe' : 'Sleep Delayed'}).`}
      </div>
    </div>
  )
}