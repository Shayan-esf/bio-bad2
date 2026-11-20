import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits, formatPersianDateShort, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { calculateMembershipStats } from '../lib/membership-model.js'
import { workoutVolume } from '../../workout/lib/history/history.js'
import Icon from '@shared/ui/Icon.jsx'

export default function MembershipAttendanceSheet({ close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)

  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])
  const { membership, attendedWorkouts = [] } = stats

  const sortedSessions = useMemo(() => {
    return [...attendedWorkouts].reverse().map((w, idx) => {
      const sessionNumber = attendedWorkouts.length - idx
      const pDate = getPersianDate(w.d)
      const vol = Number.isFinite(w.vol) ? w.vol : workoutVolume(w)
      const setsCount = (Array.isArray(w.entries) ? w.entries : []).reduce(
        (acc, e) => acc + (Array.isArray(e.sets) ? e.sets.filter(s => s.done).length : 0),
        0
      )
      return { ...w, sessionNumber, weekday: pDate.weekdayName, vol, setsCount }
    })
  }, [attendedWorkouts])

  const handleOpenWorkout = workoutId => {
    close()
    nav(workoutId ? `/history?focus=${workoutId}` : '/history')
  }

  const pct = stats.sessionProgressPct ?? 0

  return (
    <div
      className="flex flex-col gap-5 pb-10"
      style={{ padding: '16px 16px 40px', maxHeight: '85vh', overflowY: 'auto', direction: isFa ? 'rtl' : 'ltr' }}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Gradient icon badge */}
          <span
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
            style={{ background: 'linear-gradient(135deg, var(--purple), var(--blue))' }}
          >
            <Icon name="calendar" style={{ fontSize: 18, color: '#fff' }} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-black text-[var(--label)] m-0 leading-snug">
              {isFa ? 'تاریخچه حضور' : 'Attendance History'}
            </h3>
            {membership?.gymName && (
              <p className="text-[11px] text-[var(--label-3)] mt-0.5 m-0 leading-snug truncate">
                {membership.gymName} · {membership.planName}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer border-0 text-[var(--label-3)]"
          style={{ background: 'var(--surface-2)' }}
        >
          <Icon name="x" style={{ fontSize: 15 }} />
        </button>
      </div>

      {/* ── 3-cell summary ── */}
      <div className="grid grid-cols-3 gap-2">
        {/* Attended */}
        <div
          className="rounded-2xl p-3 flex flex-col items-center text-center border"
          style={{
            background: 'color-mix(in srgb, var(--purple) 10%, var(--surface-2))',
            borderColor: 'color-mix(in srgb, var(--purple) 25%, transparent)',
          }}
        >
          <span className="text-[10px] font-semibold text-[var(--label-3)] mb-1">
            {isFa ? 'مصرف‌شده' : 'Attended'}
          </span>
          <span className="text-[22px] font-black leading-none" style={{ color: 'var(--purple)' }}>
            {toPersianDigits(stats.attendedCount)}
          </span>
          <span className="text-[10px] text-[var(--label-3)] mt-1">
            {stats.isUnlimited
              ? (isFa ? 'جلسه' : 'sessions')
              : (isFa ? `از ${toPersianDigits(stats.totalSessions)}` : `of ${stats.totalSessions}`)}
          </span>
        </div>

        {/* Remaining */}
        <div
          className="rounded-2xl p-3 flex flex-col items-center text-center border"
          style={{
            background: 'color-mix(in srgb, var(--blue) 10%, var(--surface-2))',
            borderColor: 'color-mix(in srgb, var(--blue) 25%, transparent)',
          }}
        >
          <span className="text-[10px] font-semibold text-[var(--label-3)] mb-1">
            {isFa ? 'مانده' : 'Left'}
          </span>
          <span className="text-[22px] font-black leading-none" style={{ color: 'var(--blue)' }}>
            {stats.isUnlimited ? '∞' : toPersianDigits(stats.remainingSessions)}
          </span>
          <span className="text-[10px] text-[var(--label-3)] mt-1">
            {isFa ? 'جلسه باقی' : 'sessions'}
          </span>
        </div>

        {/* Days left */}
        <div
          className="rounded-2xl p-3 flex flex-col items-center text-center border"
          style={{
            background: stats.isExpiringSoon
              ? 'color-mix(in srgb, var(--amber) 10%, var(--surface-2))'
              : 'var(--surface-2)',
            borderColor: stats.isExpiringSoon
              ? 'color-mix(in srgb, var(--amber) 30%, transparent)'
              : 'var(--sep)',
          }}
        >
          <span className="text-[10px] font-semibold text-[var(--label-3)] mb-1">
            {isFa ? 'اعتبار' : 'Expires'}
          </span>
          <span
            className="text-[22px] font-black leading-none"
            style={{ color: stats.isExpiringSoon ? 'var(--amber)' : 'var(--label)' }}
          >
            {toPersianDigits(stats.daysRemaining)}
          </span>
          <span className="text-[10px] text-[var(--label-3)] mt-1">
            {isFa ? 'روز' : 'days'}
          </span>
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11.5px] font-semibold text-[var(--label-2)]">
            {isFa ? 'مصرف اشتراک' : 'Pass Usage'}
          </span>
          <span className="text-[12px] font-black" style={{ color: 'var(--purple)' }}>
            {toPersianDigits(pct)}٪
          </span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, var(--purple), var(--blue))',
            }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-[10px] text-[var(--label-3)]">۰</span>
          <span className="text-[10px] text-[var(--label-3)]">
            {stats.isUnlimited ? '∞' : toPersianDigits(stats.totalSessions)} {isFa ? 'جلسه' : 'sessions'}
          </span>
        </div>
      </div>

      {/* ── Sessions list ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-[13px] font-bold text-[var(--label)] m-0">
            {isFa ? 'جلسات ثبت‌شده' : 'Logged Sessions'}
          </h4>
          <span
            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
            style={{
              background: 'color-mix(in srgb, var(--purple) 10%, var(--surface-2))',
              color: 'var(--purple)',
              borderColor: 'color-mix(in srgb, var(--purple) 20%, transparent)',
            }}
          >
            {toPersianDigits(sortedSessions.length)} {isFa ? 'جلسه' : 'sessions'}
          </span>
        </div>

        {sortedSessions.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center text-center py-8 px-4 rounded-2xl border border-dashed"
            style={{ background: 'var(--surface-2)', borderColor: 'var(--sep)' }}
          >
            <span className="text-3xl mb-3">🏋️</span>
            <p className="text-sm font-bold text-[var(--label)] m-0">
              {isFa ? 'هنوز جلسه‌ای ثبت نشده' : 'No Sessions Yet'}
            </p>
            <p className="text-[11.5px] text-[var(--label-3)] mt-2 m-0 leading-relaxed max-w-[260px]">
              {isFa
                ? 'هر تمرین در بازه اشتراک، یک جلسه کسر می‌کند و اینجا ثبت می‌شود.'
                : 'Every workout logged within your pass period will appear here.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {sortedSessions.map(session => (
              <div
                key={session.id || session.d}
                onClick={() => handleOpenWorkout(session.id)}
                className="flex items-center gap-3 rounded-2xl border cursor-pointer transition-[transform,box-shadow] active:scale-[0.98]"
                style={{
                  background: 'var(--surface-2)',
                  borderColor: 'var(--sep)',
                  padding: '11px 12px',
                }}
              >
                {/* Session number badge */}
                <div
                  className="w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0 leading-none"
                  style={{
                    background: 'linear-gradient(135deg, color-mix(in srgb, var(--purple) 20%, var(--surface)), color-mix(in srgb, var(--blue) 20%, var(--surface)))',
                    color: 'var(--purple)',
                  }}
                >
                  <span className="text-[9px] font-bold opacity-70">{isFa ? 'جلسه' : '#'}</span>
                  <span className="text-[14px] font-black">{toPersianDigits(session.sessionNumber)}</span>
                </div>

                {/* Session info */}
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-[var(--label)] m-0 truncate leading-snug">
                    {session.name || session.routineName || (isFa ? 'تمرین بدنسازی' : 'Gym Workout')}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <span className="text-[11px] font-semibold text-[var(--label-3)]">{session.weekday}</span>
                    <span className="text-[var(--label-3)] text-[10px]">·</span>
                    <span className="text-[11px] text-[var(--label-3)]">{formatPersianDateShort(session.d)}</span>
                    {session.setsCount > 0 && (
                      <>
                        <span className="text-[var(--label-3)] text-[10px]">·</span>
                        <span className="text-[11px] text-[var(--label-3)]">
                          {isFa ? `${toPersianDigits(session.setsCount)} ست` : `${session.setsCount} sets`}
                        </span>
                      </>
                    )}
                    {session.vol > 0 && (
                      <>
                        <span className="text-[var(--label-3)] text-[10px]">·</span>
                        <span className="text-[11px] text-[var(--label-3)]">
                          {isFa
                            ? `${toPersianDigits(fmtNum(Math.round(session.vol)))} کگ`
                            : `${fmtNum(Math.round(session.vol))} kg`}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <div
                  className="flex items-center gap-0.5 shrink-0 text-[11px] font-bold"
                  style={{ color: 'var(--purple)' }}
                >
                  <span>{isFa ? 'باز' : 'Open'}</span>
                  <Icon name="chevronLeft" style={{ fontSize: 11 }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
