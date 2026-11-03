import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function PlanComparisonWorkoutsTab({ planA, planB }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {/* Plan A Days */}
      <div>
        <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          روزهای تمرینی برنامه فعلی
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(planA?.workoutDays || []).map((day, idx) => (
            <div key={day.dayId || idx} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                {day.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {(day.exercises || []).map((ex, i) => (
                  <div key={i} style={{ fontSize: 11, display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px dashed var(--sep)' }}>
                    <span style={{ color: 'var(--label)' }}>{ex.name}</span>
                    <span style={{ color: 'var(--label-2)', fontWeight: 600 }}>
                      {toPersianDigits(ex.sets)}×{toPersianDigits(ex.reps)} {ex.load ? `(${ex.load})` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Plan B Days */}
      <div>
        <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          روزهای تمرینی برنامه مقایسه
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(planB?.workoutDays || []).length > 0 ? (
            planB.workoutDays.map((day, idx) => (
              <div key={day.dayId || idx} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                  {day.title}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {(day.exercises || []).map((ex, i) => (
                    <div key={i} style={{ fontSize: 11, display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px dashed var(--sep)' }}>
                      <span style={{ color: 'var(--label)' }}>{ex.name}</span>
                      <span style={{ color: 'var(--label-2)', fontWeight: 600 }}>
                        {toPersianDigits(ex.sets)}×{toPersianDigits(ex.reps)} {ex.load ? `(${ex.load})` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--label-3)', fontSize: 12 }}>
              برنامه‌ای برای مقایسه یافت نشد.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}