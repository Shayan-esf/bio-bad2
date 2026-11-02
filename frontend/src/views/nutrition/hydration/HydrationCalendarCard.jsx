import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// A day cell's palette is driven by its status, with the selected day overriding the border.
function dayTone(status, isSelected) {
  const bg =
    status === 'met'
      ? 'rgba(34, 197, 94, 0.15)'
      : status === 'deficit'
        ? 'rgba(239, 68, 68, 0.15)'
        : status === 'partial'
          ? 'rgba(56, 189, 248, 0.15)'
          : 'var(--surface-2)'

  const border =
    isSelected
      ? '2px solid var(--blue)'
      : status === 'met'
        ? '1px solid rgba(34, 197, 94, 0.4)'
        : status === 'deficit'
          ? '1px solid rgba(239, 68, 68, 0.4)'
          : '1px solid var(--sep)'

  const textColor =
    status === 'met'
      ? 'var(--green)'
      : status === 'deficit'
        ? 'var(--red)'
        : 'var(--label)'

  return { bg, border, textColor }
}

// Month view of water intake: three summary pills, the tappable day matrix and the status legend.
export function HydrationCalendarCard({ calendarData, today, selectedIso, onSelectIso, isFa }) {
  return (
    <div className="card" style={{ padding: 18, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
            {isFa ? 'تقویم هیدراتاسیون و روزهای کم‌آب' : 'Hydration Calendar & Deficit Days'}
          </h3>
          <div className="muted small" style={{ marginTop: 2 }}>
            {isFa ? 'شناسایی روزهایی که کمتر از اندازه استاندارد آب مصرف شده' : 'Identify days with hydration deficit'}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          <span
            style={{
              fontSize: 11,
              padding: '2px 8px',
              borderRadius: 999,
              background: 'rgba(34, 197, 94, 0.12)',
              color: 'var(--green)',
              fontWeight: 700,
            }}
          >
            {isFa ? `${toPersianDigits(calendarData.metDaysCount)} روز کامل` : `${calendarData.metDaysCount} Met`}
          </span>
          <span
            style={{
              fontSize: 11,
              padding: '2px 8px',
              borderRadius: 999,
              background: 'rgba(245, 158, 11, 0.12)',
              color: 'var(--amber)',
              fontWeight: 700,
            }}
          >
            {isFa ? `${toPersianDigits(calendarData.deficitDaysCount)} روز کم‌آب` : `${calendarData.deficitDaysCount} Deficit`}
          </span>
        </div>
      </div>

      {/* 3 Monthly Metric Pills */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
        <div style={{ background: 'var(--surface-2)', padding: '10px 8px', borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
          <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'میانگین مصرف روزانه' : 'Daily Average'}</div>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
            {toPersianDigits(calendarData.avgDailyMl)} ml
          </div>
        </div>
        <div style={{ background: 'var(--surface-2)', padding: '10px 8px', borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
          <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'روزهای ثبت‌شده' : 'Logged Days'}</div>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
            {toPersianDigits(calendarData.loggedDaysCount)} {isFa ? 'روز' : 'days'}
          </div>
        </div>
        <div style={{ background: 'var(--surface-2)', padding: '10px 8px', borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
          <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'بیشترین رکورد آب' : 'Best Volume'}</div>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--blue)', marginTop: 2 }}>
            {toPersianDigits(calendarData.maxVolume)} ml
          </div>
        </div>
      </div>

      {/* Calendar Days Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {calendarData.days.map(d => {
          const isToday = d.date === today
          const isSelected = d.date === selectedIso
          const { bg, border, textColor } = dayTone(d.status, isSelected)

          return (
            <div
              key={d.date}
              onClick={() => onSelectIso(d.date)}
              style={{
                background: bg,
                border,
                borderRadius: 'var(--r-sm)',
                padding: '8px 2px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                transition: 'transform 0.1s ease',
              }}
            >
              <span style={{ fontSize: 12, fontWeight: isToday ? 800 : 600, color: textColor }}>
                {toPersianDigits(d.dayNum)}
              </span>
              <span className="muted small" style={{ fontSize: 9, marginTop: 2 }}>
                {d.total > 0 ? toPersianDigits(Math.round(d.total / 100) * 100) : '-'}
              </span>
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 14, fontSize: 11, color: 'var(--label-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} />
          <span>{isFa ? 'هدف کامل (۱۰۰٪+)' : 'Met'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)' }} />
          <span>{isFa ? 'نزدیک به هدف' : 'Partial'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)' }} />
          <span>{isFa ? 'کسری شدید آب' : 'Deficit'}</span>
        </div>
      </div>
    </div>
  )
}
