import { fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

// The package meter on /solar. It only renders for a coach-approved package (or a coach-assigned
// programme), so a trainee without a coach sees the directory banner instead of a fake 0-of-8.
export default function SolarUsageCard({
  isFa = true,
  pkg,
  stats,
  dots = [],
  coachName = '',
  isSelfDeclared = false,
  nextTiming = null,
  onCancelAppointment,
  onRescheduleAppointment,
}) {
  return (
    <section
      className="mb-4 overflow-hidden rounded-2xl border border-[var(--sep)] p-4"
      style={{ background: 'linear-gradient(160deg, rgba(245,158,11,0.16), var(--surface) 62%)' }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold text-[var(--label-2)]">
            {isFa
              ? isSelfDeclared
                ? 'پکیج و مصرف خوداظهاری'
                : 'مصرف پکیج این ماه'
              : isSelfDeclared
                ? 'Self-declared package & usage'
                : 'Package usage this month'}
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[34px] font-black leading-none tracking-tight" style={{ color: AMBER }}>
              {n(stats.usedInPackage)}
            </span>
            <span className="text-[13px] font-bold text-[var(--label-2)]">
              {isFa ? `از ${n(pkg.sessions)} جلسه` : `of ${pkg.sessions} sessions`}
            </span>
          </div>
        </div>
        <span
          className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-black"
          style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
        >
          {isFa ? `${n(stats.remaining)} جلسه باقی` : `${stats.remaining} left`}
        </span>
      </div>

      {coachName ? (
        <div className=" hidden md:block mt-2 inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]">
          <Icon name="clipboard" size={11} />
          <span className="truncate">
            {isFa ? `پکیج مربی ${coachName}` : `Coach package · ${coachName}`}
          </span>
        </div>
      ) : isSelfDeclared ? (
        <div className="hidden md:block mt-2 inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]">
          <Icon name="sun" size={11} className="text-[#B45309]" />
          <span className="truncate">
            {isFa ? 'پکیج خوداظهاری' : 'Self-declared package'}
          </span>
        </div>
      ) : null}

      {nextTiming && (
        <div className="mt-3 flex flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
              >
                <Icon name={nextTiming.hasAppointment ? 'calendar' : 'clock'} size={14} />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-[var(--label-3)]">
                  {isFa
                    ? nextTiming.hasAppointment
                      ? 'وقت نوبت سولار بعدی'
                      : 'زمان‌بندی جلسه بعدی'
                    : nextTiming.hasAppointment
                      ? 'Next solar appointment'
                      : 'Next session schedule'}
                </div>
                <div className="truncate text-[11.5px] font-black text-[var(--label)]">
                  {isFa ? nextTiming.timingLabelFa : nextTiming.timingLabelEn}
                </div>
              </div>
            </div>
            {nextTiming.hasAppointment && (
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-black"
                style={{ background: 'rgba(16,185,129,0.15)', color: '#059669' }}
              >
                {isFa ? 'رزرو تاییدشده' : 'Confirmed'}
              </span>
            )}
          </div>

          {nextTiming.hasAppointment && (onCancelAppointment || onRescheduleAppointment) && (
            <div className="flex items-center gap-2 border-t border-[var(--sep)] pt-2 mt-0.5">
              {onRescheduleAppointment && (
                <button
                  type="button"
                  onClick={() => onRescheduleAppointment(nextTiming.appointment)}
                  className="flex-1 flex items-center justify-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] py-1.5 text-[10.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] active:scale-98 transition-colors"
                >
                  <Icon name="calendar" size={12} className="text-[#B45309]" />
                  <span>{isFa ? 'درخواست جابجایی نوبت' : 'Reschedule'}</span>
                </button>
              )}
              {onCancelAppointment && (
                <button
                  type="button"
                  onClick={() => onCancelAppointment(nextTiming.appointment)}
                  className="flex items-center justify-center gap-1 rounded-lg border border-red-500/20 bg-red-500/5 px-2.5 py-1.5 text-[10.5px] font-bold text-red-600 dark:text-red-400 hover:bg-red-500/10 active:scale-98 transition-colors"
                >
                  <Icon name="xmark" size={12} />
                  <span>{isFa ? 'لغو نوبت' : 'Cancel'}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{ width: `${stats.usedPercent}%`, background: `linear-gradient(90deg, ${AMBER}, #FBBF24)` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-1">
        {dots.map(dot => (
          <div key={dot.d} className="flex flex-1 flex-col items-center gap-1">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl text-[11px] font-black"
              style={
                dot.done
                  ? { background: AMBER, color: '#fff' }
                  : {
                      background: 'var(--surface)',
                      color: 'var(--label-3)',
                      boxShadow: dot.today ? `inset 0 0 0 1.5px ${AMBER}` : 'inset 0 0 0 1px var(--sep)',
                    }
              }
            >
              {dot.done ? <Icon name="check" size={13} /> : n(dot.day)}
            </span>
            <span className="text-[9px] font-bold text-[var(--label-3)]">
              {dot.today ? (isFa ? 'امروز' : 'Today') : ''}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2">
        <span className="text-[11px] font-bold text-[var(--label-2)]">
          {isFa ? 'آخرین جلسه' : 'Last session'}
        </span>
        <span className="text-[11.5px] font-black text-[var(--label)]">
          {stats.lastVisit
            ? `${fmtDate(stats.lastVisit.d, true)} · ${n(stats.lastVisit.minutes)} ${isFa ? 'دقیقه' : 'min'}`
            : isFa
              ? 'هنوز ثبت نشده'
              : 'Not logged yet'}
        </span>
      </div>
    </section>
  )
}
