import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import { baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { todayISO, fmtNum } from '../../../lib/i18n/format.js'
import { toPersianDigits, formatPersianDateShort, getPersianDate } from '../../../lib/i18n/persian-date.js'
import { calculateMembershipStats } from '../../../lib/membership/membership-model.js'
import { workoutVolume } from '../../../lib/history/history.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function MembershipAttendanceSheet({ close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)

  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])
  const { membership, attendedWorkouts = [] } = stats

  // Sort reverse chronological (newest workout first for display)
  const sortedSessions = useMemo(() => {
    return [...attendedWorkouts].reverse().map((w, idx) => {
      // In reverse order, original 1-based chronological index is:
      const sessionNumber = attendedWorkouts.length - idx
      const pDate = getPersianDate(w.d)
      const vol = Number.isFinite(w.vol) ? w.vol : workoutVolume(w)
      const setsCount = (Array.isArray(w.entries) ? w.entries : []).reduce(
        (acc, e) => acc + (Array.isArray(e.sets) ? e.sets.filter(s => s.done).length : 0),
        0
      )
      return {
        ...w,
        sessionNumber,
        weekday: pDate.weekdayName,
        vol,
        setsCount,
      }
    })
  }, [attendedWorkouts])

  const handleOpenWorkout = workoutId => {
    close()
    if (workoutId) {
      nav(`/history?focus=${workoutId}`)
    } else {
      nav('/history')
    }
  }

  return (
    <div
      style={{
        padding: '16px 16px 32px',
        maxHeight: '85vh',
        overflowY: 'auto',
        direction: isFa ? 'rtl' : 'ltr',
      }}
    >
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CardIcon name="trophy" tone="purple" size="sm" />
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
              {isFa ? 'تاریخچه حضور و جلسات باشگاه' : 'Gym Attendance History'}
            </h3>
            <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
              {membership?.gymName} · {membership?.planName}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          style={{
            background: 'var(--surface-2)',
            border: 'none',
            borderRadius: '50%',
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--label)',
          }}
        >
          <Icon name="x" style={{ fontSize: 16 }} />
        </button>
      </div>

      {/* Metric Summary Badges */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-card, 12px)',
            padding: '10px 12px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 10 }}>
            {isFa ? 'مصرف‌شده' : 'Attended'}
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4, color: 'var(--purple)' }}>
            {toPersianDigits(stats.attendedCount)}
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 1 }}>
            {stats.isUnlimited ? (isFa ? 'جلسه' : 'sessions') : (isFa ? `از ${toPersianDigits(stats.totalSessions)} جلسه` : `/ ${stats.totalSessions}`)}
          </div>
        </div>

        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-card, 12px)',
            padding: '10px 12px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 10 }}>
            {isFa ? 'جلسات مانده' : 'Remaining'}
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4, color: 'var(--green)' }}>
            {stats.isUnlimited ? (isFa ? 'نامحدود' : '∞') : toPersianDigits(stats.remainingSessions)}
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 1 }}>
            {isFa ? 'جلسه فعال' : 'active'}
          </div>
        </div>

        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-card, 12px)',
            padding: '10px 12px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 10 }}>
            {isFa ? 'اعتبار زمانی' : 'Days Left'}
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4, color: stats.isExpiringSoon ? 'var(--amber)' : 'var(--label)' }}>
            {toPersianDigits(stats.daysRemaining)}
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 1 }}>
            {isFa ? 'روز تا پایان' : 'days left'}
          </div>
        </div>
      </div>

      {/* Session Progress Bar */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 5 }}>
          <span className="muted">{isFa ? 'پیشرفت مصرف جلسات' : 'Pass Consumption'}</span>
          <span style={{ fontWeight: 700, color: 'var(--purple)' }}>{toPersianDigits(stats.sessionProgressPct)}٪</span>
        </div>
        <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
          <div
            style={{
              width: `${stats.sessionProgressPct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--purple), var(--blue))',
              borderRadius: 999,
            }}
          />
        </div>
      </div>

      {/* Sessions List */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <h4 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
            {isFa ? 'لیست جلسات کسرشده (به تفکیک تاریخ):' : 'Logged Sessions in this Pass:'}
          </h4>
          <span className="muted small" style={{ fontSize: 11 }}>
            {isFa ? `${toPersianDigits(sortedSessions.length)} جلسه ثبت‌شده` : `${sortedSessions.length} sessions`}
          </span>
        </div>

        {sortedSessions.length === 0 ? (
          <div
            style={{
              padding: '28px 16px',
              textAlign: 'center',
              background: 'var(--surface-2)',
              borderRadius: 'var(--r-card, 14px)',
              border: '1px dashed var(--sep)',
            }}
          >
            <div style={{ fontSize: 24, color: 'var(--label-muted)', marginBottom: 8 }}>
              <Icon name="calendar" />
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--label)' }}>
              {isFa ? 'هنوز جلسه‌ای مصرف نشده است' : 'No Sessions Attended Yet'}
            </div>
            <div className="muted small" style={{ fontSize: 12, marginTop: 6, lineHeight: 1.6, maxWidth: 300, margin: '6px auto 0' }}>
              {isFa
                ? 'به محض ثبت یا انجام هر تمرین در بازه اشتراک، جلسه تمرین خودکار از اشتراک کسر شده و لاگ آن اینجا ثبت خواهد شد.'
                : 'Whenever you log a workout within the pass period, it will auto-deduct a session and record the attendance here.'}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sortedSessions.map(session => (
              <div
                key={session.id || session.d}
                onClick={() => handleOpenWorkout(session.id)}
                style={{
                  background: 'var(--surface-2)',
                  borderRadius: 'var(--r-card, 14px)',
                  padding: '12px 14px',
                  border: '1px solid var(--sep)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  cursor: 'pointer',
                  transition: 'background 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: 'color-mix(in srgb, var(--purple) 15%, var(--surface))',
                      color: 'var(--purple)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    <span>{isFa ? 'جلسه' : '#'}</span>
                    <span style={{ fontSize: 12, marginTop: -2 }}>
                      {toPersianDigits(session.sessionNumber)}
                    </span>
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                        {session.name || session.routineName || (isFa ? 'تمرین سالن و بدنسازی' : 'Gym Workout')}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontSize: 11, color: 'var(--label-muted)' }}>
                      <span style={{ fontWeight: 600 }}>{session.weekday}</span>
                      <span>·</span>
                      <span>{formatPersianDateShort(session.d)}</span>
                      {session.setsCount > 0 && (
                        <>
                          <span>·</span>
                          <span>{isFa ? `${toPersianDigits(session.setsCount)} ست انجام‌شده` : `${session.setsCount} sets`}</span>
                        </>
                      )}
                      {session.vol > 0 && (
                        <>
                          <span>·</span>
                          <span>{isFa ? `${toPersianDigits(fmtNum(Math.round(session.vol)))} کیلوگرم` : `${fmtNum(Math.round(session.vol))} kg`}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--purple)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                  <span>{isFa ? 'جزئیات' : 'View'}</span>
                  <Icon name="chevronLeft" style={{ fontSize: 12 }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
