import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { workoutVolume } from '@domains/workout/lib/history/history.js'

export default function GymMembershipSessionHistory({
  weeklyAttendance = [],
  stats = {},
  isFa = true,
  nav,
}) {
  // Track open/collapsed state for each week. By default, open weeks that have workouts.
  const [expandedWeeks, setExpandedWeeks] = useState(() => {
    const initial = {}
    weeklyAttendance.forEach(w => {
      if (w.count > 0 || w.weekIndex === 1) {
        initial[w.weekIndex] = true
      }
    })
    return initial
  })

  const toggleWeek = weekIndex => {
    setExpandedWeeks(prev => ({
      ...prev,
      [weekIndex]: !prev[weekIndex],
    }))
  }

  const handleWorkoutClick = w => {
    if (!nav) return
    const id = w.id || w.start || w.d
    if (id) {
      nav(`/history?focus=${id}`, { state: { workout: w } })
    } else {
      nav('/history')
    }
  }

  const totalAttended = stats?.attendedCount || 0
  const totalSessions = stats?.totalSessions || 12
  const remaining = stats?.remainingSessions != null ? stats.remainingSessions : Math.max(0, totalSessions - totalAttended)

  return (
    <div
      className="card card-spec"
      style={{
        padding: '20px 18px',
        marginBottom: 20,
        borderRadius: 20,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 16,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              background: 'color-mix(in srgb, var(--purple) 15%, transparent)',
              color: 'var(--purple)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
            }}
          >
            <Icon name="calendar" />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'تاریخچه تفکیکی جلسات دوره' : 'Cycle Session Breakdown'}
            </h3>
            <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
              {isFa
                ? 'تفکیک جلسات هفتگی و سهمیه کسر شده از اشتراک'
                : 'Weekly workout attendance and deducted quota'}
            </div>
          </div>
        </div>

        {/* Global Summary Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              padding: '3px 9px',
              borderRadius: 999,
              background: 'color-mix(in srgb, var(--green) 14%, transparent)',
              color: 'var(--green)',
              border: '1px solid color-mix(in srgb, var(--green) 25%, transparent)',
            }}
          >
            {isFa ? `${toPersianDigits(totalAttended)} جلسه رفته` : `${totalAttended} attended`}
          </span>
          {!stats?.isUnlimited && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                padding: '3px 9px',
                borderRadius: 999,
                background: 'color-mix(in srgb, var(--purple) 14%, transparent)',
                color: 'var(--purple)',
                border: '1px solid color-mix(in srgb, var(--purple) 25%, transparent)',
              }}
            >
              {isFa ? `${toPersianDigits(remaining)} جلسه باقی‌مانده` : `${remaining} left`}
            </span>
          )}
        </div>
      </div>

      {/* Weekly Breakdown Accordion List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {weeklyAttendance.map(w => {
          const isExpanded = !!expandedWeeks[w.weekIndex]
          const pct = Math.min(100, Math.round((w.count / (w.goal || 3)) * 100))
          const hasWorkouts = Array.isArray(w.workouts) && w.workouts.length > 0

          return (
            <div
              key={w.weekIndex}
              style={{
                background: 'var(--surface-2)',
                borderRadius: 16,
                border: '1px solid var(--sep)',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Week Header Row */}
              <div
                onClick={() => toggleWeek(w.weekIndex)}
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 9,
                      background: w.count > 0 ? 'var(--purple)' : 'var(--surface-3)',
                      color: w.count > 0 ? '#fff' : 'var(--label-2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    {toPersianDigits(w.weekIndex)}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
                        {isFa ? (w.ordinalLabel || w.label) : `Week ${w.weekIndex}`}
                      </span>
                      <span className="muted" style={{ fontSize: 11 }}>
                        ({w.shortRange})
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 8,
                      background: w.count > 0
                        ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                        : 'var(--surface-3)',
                      color: w.count > 0 ? 'var(--green)' : 'var(--label-2)',
                    }}
                  >
                    {isFa
                      ? `${toPersianDigits(w.count)} جلسه`
                      : `${w.count} sessions`}
                  </span>

                  <Icon
                    name={isExpanded ? 'chevronUp' : 'chevronDown'}
                    style={{
                      fontSize: 14,
                      color: 'var(--label-2)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </div>
              </div>

              {/* Progress Mini Bar */}
              <div style={{ height: 3, background: 'var(--surface-3)', width: '100%' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: w.count >= w.goal
                      ? 'var(--green)'
                      : 'linear-gradient(90deg, var(--purple), var(--blue))',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>

              {/* Collapsible Workouts List */}
              {isExpanded && (
                <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {hasWorkouts ? (
                    w.workouts.map((workout, idx) => {
                      const pDate = getPersianDate(workout.d)
                      const vol = Number.isFinite(workout.vol) ? workout.vol : workoutVolume(workout)
                      const totalSets = (Array.isArray(workout.entries) ? workout.entries : []).reduce(
                        (acc, e) => acc + (Array.isArray(e.sets) ? e.sets.filter(s => s.done).length : 0),
                        0
                      )
                      const exCount = Array.isArray(workout.entries) ? workout.entries.length : 0

                      return (
                        <div
                          key={workout.id || idx}
                          onClick={() => handleWorkoutClick(workout)}
                          style={{
                            background: 'var(--surface)',
                            borderRadius: 12,
                            padding: '10px 12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                            border: '1px solid color-mix(in srgb, var(--sep) 70%, transparent)',
                            transition: 'transform 0.15s ease, background 0.15s ease',
                          }}
                          onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
                          onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: 10,
                                background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(59, 130, 246, 0.15))',
                                color: 'var(--purple)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 14,
                                flexShrink: 0,
                              }}
                            >
                              <Icon name="dumbbell" />
                            </div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                                {workout.name || (isFa ? 'تمرین باشگاه' : 'Gym Workout')}
                              </div>
                              <div
                                style={{
                                  fontSize: 11,
                                  color: 'var(--label-2)',
                                  marginTop: 2,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  flexWrap: 'wrap',
                                }}
                              >
                                <span>{isFa ? `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName}` : workout.d}</span>
                                {totalSets > 0 && (
                                  <>
                                    <span>•</span>
                                    <span>{isFa ? `${toPersianDigits(totalSets)} ست` : `${totalSets} sets`}</span>
                                  </>
                                )}
                                {vol > 0 && (
                                  <>
                                    <span>•</span>
                                    <span>{isFa ? `${toPersianDigits(fmtNum(Math.round(vol)))} کیلوگرم` : `${Math.round(vol)}kg`}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span
                              style={{
                                fontSize: 9.5,
                                fontWeight: 700,
                                padding: '2px 6px',
                                borderRadius: 6,
                                background: 'color-mix(in srgb, var(--purple) 12%, transparent)',
                                color: 'var(--purple)',
                              }}
                            >
                              {isFa ? 'کسر از سهمیه' : 'Deducted'}
                            </span>
                            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13, color: 'var(--label-3)' }} />
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div
                      style={{
                        padding: '12px 10px',
                        textAlign: 'center',
                        fontSize: 11.5,
                        color: 'var(--label-2)',
                        background: 'var(--surface)',
                        borderRadius: 12,
                        border: '1px dashed var(--sep)',
                      }}
                    >
                      {isFa ? 'هیچ جلسه‌ای در این هفته ثبت نشده است.' : 'No sessions logged in this week.'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
