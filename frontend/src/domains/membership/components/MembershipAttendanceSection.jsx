import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'

export default function MembershipAttendanceSection({
  stats,
  weeklyAttendance,
  isFa,
  openAttendanceModal,
}) {
  return (
    <div className="card p-4 mb-5">
      {/* Header */}
      <div className="flex flex-col gap-2 mb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[var(--label)] m-0 leading-snug">
              {isFa ? 'روند حضور در باشگاه' : 'Weekly Attendance'}
            </h3>
            <div className="text-[11px] text-[var(--label-3)] mt-0.5 leading-snug">
              {isFa
                ? 'توزیع جلسات تمرینی در دوره اشتراک جاری'
                : 'Workouts logged within current membership cycle'}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-[var(--purple)]">
              {isFa ? `${toPersianDigits(stats.attendedCount)} جلسه` : `${stats.attendedCount} total`}
            </span>
            <button
              type="button"
              onClick={openAttendanceModal}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border-0"
              style={{
                background: 'color-mix(in srgb, var(--purple) 15%, transparent)',
                color: 'var(--purple)',
              }}
            >
              <Icon name="calendar" style={{ fontSize: 12 }} />
              <span>{isFa ? 'جزئیات' : 'Log'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Weekly Bars */}
      <div className="flex flex-col gap-2.5">
        {weeklyAttendance.map(w => {
          const pct = Math.min(100, Math.round((w.count / w.goal) * 100))
          const goalMet = w.count >= w.goal
          return (
            <div key={w.weekIndex} className="flex items-center gap-2">
              <div className="text-xs font-semibold text-[var(--label)] shrink-0" style={{ width: 60 }}>
                {w.label}
              </div>
              <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{
                    width: `${pct}%`,
                    background: goalMet
                      ? 'linear-gradient(90deg, var(--green), #4ADE80)'
                      : 'linear-gradient(90deg, var(--purple), var(--blue))',
                  }}
                />
              </div>
              <div className="text-xs font-bold shrink-0 tabular-nums" style={{ minWidth: 52, textAlign: isFa ? 'left' : 'right' }}>
                <span style={{ color: goalMet ? 'var(--green)' : 'var(--label)' }}>
                  {toPersianDigits(w.count)}
                </span>
                <span className="text-[var(--label-3)] font-normal text-[11px]">
                  {isFa ? `/${toPersianDigits(w.goal)}` : `/${w.goal}`}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Workouts Chip Strip */}
      {stats.attendedWorkouts.length > 0 && (
        <div className="mt-4 pt-3.5 border-t border-[var(--sep)]">
          <div className="text-[11px] text-[var(--label-3)] mb-2">
            {isFa ? 'جلسات ثبت‌شده در این دوره:' : 'Logged sessions in this cycle:'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stats.attendedWorkouts.map((w, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md text-[11px] text-[var(--label)] border border-[var(--sep)]"
                style={{ background: 'var(--surface-2)', fontFamily: isFa ? 'inherit' : 'monospace' }}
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
