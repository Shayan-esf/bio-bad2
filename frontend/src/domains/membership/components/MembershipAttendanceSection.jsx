import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'

export default function MembershipAttendanceSection({
  stats,
  weeklyAttendance,
  isFa,
  openAttendanceModal,
}) {
  return (
    <div className="card" style={{ padding: 18, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
            {isFa ? 'روند حضور در باشگاه (۴ هفته دوره)' : 'Weekly Attendance Consistency'}
          </h3>
          <div className="muted small" style={{ marginTop: 3 }}>
            {isFa
              ? 'توزیع جلسات تمرینی انجام‌شده در دوره اشتراک جاری'
              : 'Workouts logged within current membership cycle'}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={openAttendanceModal}
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 'var(--r-sm)',
              background: 'color-mix(in srgb, var(--purple) 15%, transparent)',
              color: 'var(--purple)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Icon name="calendar" style={{ fontSize: 12 }} />
            <span>{isFa ? 'ریز جزئیات جلسات' : 'Sessions Log'}</span>
          </button>
          <div style={{ fontSize: 12, color: 'var(--purple)', fontWeight: 600 }}>
            {isFa ? `${toPersianDigits(stats.attendedCount)} جلسه کل` : `${stats.attendedCount} Total`}
          </div>
        </div>
      </div>

      {/* Weekly Bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {weeklyAttendance.map(w => {
          const pct = Math.min(100, Math.round((w.count / w.goal) * 100))
          const goalMet = w.count >= w.goal
          return (
            <div key={w.weekIndex} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 68, fontSize: 12, fontWeight: 600, color: 'var(--label)' }}>
                {w.label}
              </div>
              <div style={{ flex: 1, height: 10, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: goalMet
                      ? 'linear-gradient(90deg, var(--green), #4ADE80)'
                      : 'linear-gradient(90deg, var(--purple), var(--blue))',
                    borderRadius: 999,
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
              <div style={{ minWidth: 64, textAlign: isFa ? 'left' : 'right', fontSize: 12, fontWeight: 700 }}>
                <span style={{ color: goalMet ? 'var(--green)' : 'var(--label)' }}>
                  {toPersianDigits(w.count)}
                </span>
                <span className="muted" style={{ fontSize: 11, fontWeight: 400 }}>
                  {isFa ? ` از ${toPersianDigits(w.goal)}` : ` / ${w.goal}`}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Workouts Chip Strip */}
      {stats.attendedWorkouts.length > 0 && (
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--sep)' }}>
          <div className="sub" style={{ fontSize: 11, marginBottom: 8 }}>
            {isFa ? 'تاریخ جلسات ثبت‌شده در این دوره:' : 'Logged sessions in this cycle:'}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {stats.attendedWorkouts.map((w, idx) => (
              <span
                key={idx}
                style={{
                  padding: '3px 8px',
                  borderRadius: 6,
                  background: 'var(--surface-2)',
                  fontSize: 11,
                  color: 'var(--label)',
                  border: '1px solid var(--sep)',
                  fontFamily: isFa ? 'inherit' : 'monospace',
                }}
              >
                {formatPersianDateShort(w.d)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
