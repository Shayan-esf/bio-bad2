import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function CaffeineAnswerCards({
  isFa,
  clearedStr,
  clearedTime,
  cutoff,
  cutoffStr,
  isNowInDangerZone,
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 8,
        marginBottom: 12,
      }}
    >
      {/* Answer 1: When effect ends */}
      <div
        style={{
          padding: '10px 12px',
          borderRadius: 12,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: '#A77450' }}>
          <Icon name="bolt" style={{ fontSize: 12 }} />
          <span>{isFa ? 'پایان اثر دوز فعلی' : 'Caffeine Effect Ends'}</span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)', marginTop: 3 }}>
          {clearedStr
            ? (isFa ? `حدود ساعت ${clearedStr}` : `~${clearedStr}`)
            : (isFa ? 'هم‌اکنون پاکسازی شده' : 'Already Cleared')}
        </div>
        <div className="muted small" style={{ fontSize: 10, marginTop: 2, lineHeight: 1.4 }}>
          {clearedStr
            ? (isFa
                ? (clearedTime.getTime() < cutoff.getTime()
                    ? 'بعد از این ساعت اگر خواستی می‌توانی دوباره بنوشی.'
                    : 'اما چون بعد از ساعت کات‌آف است، مصرف نکن!')
                : 'Stimulant drops below 20mg.')
            : (isFa ? 'کافئین فعالی در خونت نمانده است.' : 'No active caffeine in blood.')}
        </div>
      </div>

      {/* Answer 2: Where NOT to drink (Sleep Danger Cutoff) */}
      <div
        style={{
          padding: '10px 12px',
          borderRadius: 12,
          background: isNowInDangerZone ? 'rgba(239, 68, 68, 0.08)' : 'rgba(16, 185, 129, 0.08)',
          border: `1px solid ${isNowInDangerZone ? '#ef4444' : '#059669'}33`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: isNowInDangerZone ? '#ef4444' : '#059669' }}>
          <Icon name={isNowInDangerZone ? 'xmark' : 'moon'} style={{ fontSize: 12 }} />
          <span>{isFa ? 'مرز تداخل با خواب' : 'Sleep Danger Cutoff'}</span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: isNowInDangerZone ? '#ef4444' : '#059669', marginTop: 3 }}>
          {isFa ? `از ساعت ${cutoffStr} به بعد` : `After ${cutoffStr}`}
        </div>
        <div className="muted small" style={{ fontSize: 10, marginTop: 2, lineHeight: 1.4, color: isNowInDangerZone ? '#ef4444' : 'var(--label-2)' }}>
          {isFa
            ? (isNowInDangerZone
                ? '⛔ اکنون در محدودهٔ خطری؛ هر مصرفی خواب را مختل می‌کند.'
                : '✓ قبل از این ساعت بخور تا شب زیر ۵۰mg پاکسازی شود.')
            : 'Keep under 50mg for deep sleep.'}
        </div>
      </div>
    </div>
  )
}