import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CAFFEINE_KINDS } from '@domains/nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

export function CaffeineTrendsTab({ weeklyTrend, selectedIso, isFa, onSelectIso }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Weekly 7-Day Bar Chart */}
      <div className="card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CardIcon name="chart" tone="coffee" size="sm" />
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'مصرف ۷ روز اخیر' : 'Past 7 Days Trend'}
            </h4>
          </div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#A77450' }}>
            {isFa ? `میانگین: ${toPersianDigits(weeklyTrend.avgDailyMg)} mg` : `Avg: ${weeklyTrend.avgDailyMg}mg`}
          </div>
        </div>

        {/* Bars */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 8,
            alignItems: 'flex-end',
            height: 120,
            paddingTop: 10,
            borderBottom: '1px solid var(--sep)',
            paddingBottom: 8,
          }}
        >
          {weeklyTrend.days.map(d => {
            const maxBar = Math.max(300, ...weeklyTrend.days.map(x => x.totalMg))
            const barHeight = Math.max(6, (d.totalMg / maxBar) * 90)
            const isSelected = d.date === selectedIso
            return (
              <div
                key={d.date}
                onClick={() => onSelectIso(d.date)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                }}
              >
                <span style={{ fontSize: 9, fontWeight: 700, color: d.totalMg > 0 ? '#A77450' : 'var(--label-3)' }}>
                  {d.totalMg > 0 ? toPersianDigits(d.totalMg) : '۰'}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 24,
                    height: barHeight,
                    borderRadius: 6,
                    background: isSelected
                      ? '#A77450'
                      : d.hasLate
                        ? '#d97706'
                        : d.totalMg > 0
                          ? 'rgba(167, 116, 80, 0.45)'
                          : 'var(--surface-3)',
                    transition: 'height 0.2s ease',
                  }}
                />
                <span style={{ fontSize: 10, fontWeight: isSelected ? 800 : 500, color: isSelected ? '#A77450' : 'var(--label-2)' }}>
                  {toPersianDigits(d.dayNum)}
                </span>
              </div>
            )
          })}
        </div>

        {/* Trend Summary KPIs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginTop: 14,
          }}
        >
          <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
            <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'روزهای پاک و بدون تداخل خواب' : 'Sleep-Clean Days'}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#059669', marginTop: 2 }}>
              {toPersianDigits(weeklyTrend.cleanDaysCount)} {isFa ? 'از ۷ روز' : 'of 7 days'}
            </div>
          </div>
          <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
            <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'کل کافئین هفته' : 'Total Period'}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
              {toPersianDigits(weeklyTrend.totalPeriodMg)} mg
            </div>
          </div>
        </div>
      </div>

      {/* Drink Kinds Breakdown */}
      <div className="card" style={{ padding: '16px' }}>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
          {isFa ? 'توزیع منابع کافئین' : 'Caffeine Sources Breakdown'}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {Object.entries(weeklyTrend.kindTotals).map(([k, mg]) => {
            if (mg <= 0) return null
            const meta = CAFFEINE_KINDS[k] || CAFFEINE_KINDS.other
            const pct = weeklyTrend.totalPeriodMg > 0 ? Math.round((mg / weeklyTrend.totalPeriodMg) * 100) : 0
            return (
              <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: meta.color }} />
                  <span style={{ fontWeight: 600, color: 'var(--label)' }}>{isFa ? meta.labelFa : meta.labelEn}</span>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--label)' }}>
                  {toPersianDigits(mg)} mg ({toPersianDigits(pct)}٪)
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
