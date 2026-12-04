import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import FastingHistory from './FastingHistory.jsx'
import FastingPlanner from './FastingPlanner.jsx'
import { fastingPlanSessions } from '@domains/nutrition/lib/fasting/fasting-plan.js'
import { fastingHistoryEntries } from '@domains/nutrition/lib/fasting/fasting-history.js'
import FastingProgressRing from '@domains/today/features/fasting/FastingProgressRing.jsx'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  FASTING_PROTOCOLS,
  normalizeFasting,
  protocolById,
  fastingWindow,
  fastingEnabled,
  formatClock,
  fmtHMS,
  fmtHM,
} from '@domains/nutrition/lib/fasting/fasting.js'
import { useFastingActions } from '@domains/today/features/fasting/useFasting.js'
import FastingSetupSheet from '@domains/today/features/fasting/FastingSetupSheet.jsx'
import FastingStatusBadge from '@domains/today/features/fasting/FastingStatusBadge.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'


export default function FastingView() {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const actions = useFastingActions()

  const enabled = fastingEnabled(S, user)
  const fastingState = normalizeFasting(S?.fasting)
  const protocolId = fastingState.protocol
  const activeProtocol = protocolById(protocolId)

  const [now, setNow] = useState(() => Date.now())
  const [sheet, setSheet] = useState(null)
  const [resetPending, setResetPending] = useState(null)
  const [pastEnd, setPastEnd] = useState('')
  const [endError, setEndError] = useState(false)

  const w = useMemo(
    () => fastingWindow(fastingState, now),
    [fastingState.protocol, fastingState.isFasting, fastingState.startTime, now]
  )
  const running = Boolean(w.startMs)
  const sessions = fastingPlanSessions(fastingState.plan, fastingHistoryEntries(fastingState.history), now)
  const startPlannedFast = protocol => {
    actions.startNow(protocol)
    setNow(Date.now())
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!enabled) return
    const timer = setInterval(() => setNow(Date.now()), running ? 1000 : 15000)
    return () => clearInterval(timer)
  }, [enabled, running])

  const openPast = () => setSheet({ startMs: null })
  const openEdit = () => setSheet({ startMs: w.startMs, protocolId })
  const confirmSheet = ({ protocol, startMs, reminder }) => {
    actions.startAt(startMs, protocol, { reminder, isFasting: w?.phase !== 'eat' })
    setNow(Date.now())
    setSheet(null)
  }

  const finish = endMs => {
    actions.endFast(endMs)
    setNow(Date.now())
    setPastEnd('')
    setEndError(false)
  }

  const submitPastEnd = event => {
    event.preventDefault()
    const endMs = new Date(pastEnd).getTime()
    if (!Number.isFinite(endMs) || endMs < w.startMs || endMs > Date.now()) {
      setEndError(true)
      return
    }
    finish(endMs)
  }

  const status = w.status
  const badgeStatus = w.phase === 'eat' && status === 'stale' ? 'eatingOver' : status

  const countdownLabel = w.phase === 'eat'
    ? (w.goalReached
        ? (isFa ? 'پنجره غذا بیش از موعد باز مانده:' : 'Eating window over by:')
        : (isFa ? 'مانده تا پایان پنجره غذا:' : 'Eating window remaining:'))
    : (w.goalReached
        ? (isFa ? 'از هدف گذشته:' : 'Past the goal:')
        : (isFa ? 'مانده تا پایان فست:' : 'Fast remaining:'))

  const windowCells = w.phase === 'fast'
    ? [
        { icon: 'moon', label: isFa ? 'شروع فست' : 'Fast started', value: formatClock(w.startMs, { isFa, nowMs: now }).text },
        { icon: 'timer', label: isFa ? 'پایان فست' : 'Fast ends', value: formatClock(w.endMs, { isFa, nowMs: now }).text },
      ]
    : [
        { icon: 'utensils', label: isFa ? 'شروع غذا' : 'Eating started', value: formatClock(w.startMs, { isFa, nowMs: now }).text },
        { icon: 'timer', label: isFa ? 'پایان پنجره غذا' : 'Eating ends', value: formatClock(w.eatEndMs, { isFa, nowMs: now }).text },
      ]

  const idlePreview = [
    { icon: 'timer', label: isFa ? 'پایان فست' : 'Fast ends', value: formatClock(now + activeProtocol.fastHours * 3600000, { isFa, nowMs: now }).text },
    { icon: 'utensils', label: isFa ? 'مدت پنجره غذا' : 'Eating window length', value: isFa ? `${toPersianDigits(activeProtocol.eatHours)} ساعت` : `${activeProtocol.eatHours}h` },
  ]

  const protocolLine = isFa
    ? `پروتکل ${activeProtocol.labelFa} • ${toPersianDigits(activeProtocol.fastHours)} ساعت ناشتایی`
    : `${activeProtocol.fastHours}h fast • ${activeProtocol.eatHours}h eating window`

  return (
    <div className="narrow pb-24" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      <PageHeader
        title={isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
        subtitle={isFa ? 'زمان‌بندی و روند ناشتایی' : 'Schedule, protocol and fasting history'}
        icon="timer"
        iconColor="blue"
        iconSize="lg"
        backTo="/home"
        actions={enabled && !running ? (
          <button
            type="button"
            className="iconbtn"
            onClick={openEdit}
            aria-label={isFa ? 'تنظیم ساعت شروع' : 'Set start time'}
            title={isFa ? 'تنظیم ساعت شروع' : 'Set start time'}
          >
            <Icon name="gear" />
          </button>
        ) : null}
      />

      {!enabled && (
        <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
          <div className="flex items-start gap-3">
            <CardIcon name="timer" tone="blue" size="md" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'فستینگ خاموش است' : 'Fasting is off'}
              </h2>
              <p className="text-xs text-[var(--label-2)] m-0 mt-1">
                {isFa
                  ? 'با فعال‌کردن، تایمر روی صفحه امروز و کنترل کامل همین‌جا فعال می‌شود.'
                  : 'Turn it on to get a timer on Today and full control here.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={actions.enable}
            className="mt-3 w-full py-2.5 rounded-xl text-xs font-black bg-blue-700 hover:bg-blue-600 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Icon name="play" style={{ fontSize: 12 }} />
            <span>{isFa ? 'فعال کردن فستینگ' : 'Enable fasting'}</span>
          </button>
        </div>
      )}

      {enabled && (
        <>
          <div
            className="card blue"
            data-tone="blue"
            style={{ padding: 16, marginBottom: 16, position: 'relative', overflow: 'hidden' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="timer" tone="blue" size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="m-0 text-base font-black text-[var(--label)] truncate">
                    {isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
                  </h2>
                  <FastingStatusBadge status={badgeStatus} isFa={isFa} />
                </div>
                <p className="text-[11px] text-[var(--label-2)] m-0 mt-1 truncate">{protocolLine}</p>
              </div>
            </div>

            {running ? (
              <>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[var(--label-2)]">{countdownLabel}</div>
                    <bdi dir="ltr" className="mt-1 block text-3xl font-black tabular-nums leading-none">
                      {w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHMS(w.remainingMs, isFa)}
                    </bdi>
                    <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">
                      {isFa ? 'زمان سپری‌شده' : 'Elapsed'} <bdi dir="ltr">{fmtHM(w.elapsedMs, isFa)}</bdi>
                    </p>
                  </div>
                  <FastingProgressRing value={w.pct} label={w.phase === 'fast' ? (isFa ? 'پیشرفت هدف ناشتایی' : 'Fasting goal progress') : (isFa ? 'زمان سپری‌شدهٔ پنجره غذا' : 'Eating window elapsed')} isFa={isFa} className="text-blue-700 dark:text-blue-300" />
                </div>

                <ClockGrid cells={windowCells} />

                {badgeStatus === 'stale' && (
                  <div className="mt-3 p-2 rounded-xl border border-rose-500/25 bg-rose-500/10 text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                    {isFa
                      ? 'این فست بیش از ۲۶ ساعت است؛ فراموش کردی تمامش کنی؟ ساعت شروع را اصلاح کن یا پنجره غذا را شروع کن.'
                      : 'This fast is over 26 hours old — did you forget to close it? Correct the start or open the eating window.'}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={w.phase === 'fast' ? () => finish() : () => { actions.startNow(protocolId); setNow(Date.now()) }}
                    className={`flex-1 min-w-0 min-h-11 py-2.5 px-3 rounded-xl text-xs font-black text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] bg-blue-700 hover:bg-blue-600`}
                  >
                    <Icon name={w.phase === 'fast' ? 'utensils' : 'timer'} style={{ fontSize: 12 }} className="shrink-0" />
                    <span className="truncate">
                      {w.phase === 'fast'
                        ? (isFa ? 'پایان ناشتایی و شروع غذا' : 'End fast & eat')
                        : (isFa ? 'شروع فست بعدی' : 'Start next fast')}
                    </span>
                  </button>
                  <SmallIconButton onClick={openEdit} icon="clock" label={isFa ? 'اصلاح ساعت شروع' : 'Correct start'} />
                  <SmallIconButton onClick={() => setResetPending(w.startMs)} icon="reset" label={isFa ? 'لغو بازه فعلی' : 'Discard current window'} danger />
                </div>
                {resetPending === w.startMs && (
                  <div className="mt-3 rounded-xl bg-rose-500/10 p-3 text-xs">
                    <p className="mb-2 mt-0">{isFa ? 'بازهٔ فعال پاک می‌شود و سابقهٔ ثبت‌شده حفظ می‌شود.' : 'The active window will be cleared and saved history will be kept.'}</p>
                    <button type="button" className="min-h-11 rounded-lg bg-rose-100 px-3 font-bold text-rose-800" onClick={() => { actions.resetFast(); setResetPending(null) }}>
                      {isFa ? 'لغو بازه' : 'Discard window'}
                    </button>
                    <button type="button" className="min-h-11 px-3 font-bold" onClick={() => setResetPending(null)}>
                      {isFa ? 'ادامه بازه' : 'Keep window'}
                    </button>
                  </div>
                )}
                {w.phase === 'fast' && (
                  <details key={w.startMs} className="mt-2 text-xs">
                    <summary className="cursor-pointer py-2 font-bold">{isFa ? 'ناشتایی را قبلاً تمام کردم' : 'I finished earlier'}</summary>
                    <form onSubmit={submitPastEnd} className="mt-1 grid gap-2">
                      <label className="grid min-w-0 gap-1 text-[var(--label-2)]">
                        {isFa ? 'تاریخ و ساعت پایان' : 'End date and time'}
                        <PersianDateField withTime value={pastEnd} onChange={event => { setPastEnd(event.target.value); setEndError(false) }} required className="min-h-11 min-w-0 rounded-lg bg-black/5 px-2 dark:bg-white/10" />
                      </label>
                      {endError && <p role="alert" className="m-0 text-rose-700 dark:text-rose-300">{isFa ? 'زمان پایان باید بین شروع ناشتایی و الان باشد.' : 'Choose a time between the start of your fast and now.'}</p>}
                      <button type="submit" className="min-h-11 rounded-lg bg-blue-500/10 px-2 font-bold">{isFa ? 'ثبت پایان' : 'Log end time'}</button>
                    </form>
                  </details>
                )}
              </>
            ) : (
              <>
                <div className="mt-4 text-[11px] font-bold text-[var(--label-3)]">
                  {isFa ? 'اگر الان شروع کنی' : 'If you start now'}
                </div>
                <ClockGrid cells={idlePreview} />
                <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => { actions.startNow(protocolId); setNow(Date.now()) }}
                    className="flex-1 min-w-0 min-h-11 py-2.5 px-3 rounded-xl text-xs font-black bg-blue-700 hover:bg-blue-600 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Icon name="play" style={{ fontSize: 12 }} className="shrink-0" />
                    <span className="truncate">{isFa ? 'شروع از الان' : 'Start now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={openPast}
                    className="py-2.5 px-3 rounded-xl text-xs font-black border border-black/5 dark:border-white/5 bg-blue-500/10 text-[var(--label-2)] hover:text-blue-600 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isFa ? 'از ساعتی که شروع کردم' : 'I started earlier'}
                  </button>
                </div>
              </>
            )}
          </div>

          <FastingPlanner isFa={isFa} now={now} sessions={sessions} protocolId={protocolId} onSave={actions.savePlan}
            onStart={w.phase === 'fast' ? undefined : startPlannedFast} />
          <FastingHistory history={fastingState.history} isFa={isFa} now={now} protocolId={protocolId}
            onSave={actions.logPastFast} sessions={sessions} weights={S?.bodyweight} unit={S?.unit} />

          <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
            <div className="flex items-center gap-2 mb-1">
              <CardIcon name="timer" tone="blue" size="sm" />
              <h3 className="m-0 text-sm font-black text-[var(--label)]">{isFa ? 'پروتکل' : 'Protocol'}</h3>
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0 mb-3">
              {running
                ? (isFa ? 'برای تغییر پروتکل، اول فست جاری را ریست کن.' : 'Reset the current fast before changing the protocol.')
                : (isFa ? 'یک برنامه ۲۴ ساعته؛ ناشتایی و پنجره غذا با هم.' : 'A 24-hour split of fasting and eating.')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {FASTING_PROTOCOLS.map(p => {
                const active = protocolId === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    disabled={running}
                    onClick={() => actions.setProtocol(p.id)}
                    className={`text-start p-2.5 rounded-xl border transition-colors ${
                      active
                        ? 'border-blue-500/60 bg-blue-500/10'
                        : 'border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.03]'
                    } ${running ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-blue-500/40'}`}
                  >
                    <div className={`text-xs font-black ${active ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--label)]'}`}>
                      {isFa ? p.labelFa : `${p.fastHours}:${p.eatHours}`}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--label-3)] mt-0.5">
                      {isFa
                        ? `${toPersianDigits(p.fastHours)} ساعت ناشتایی • ${toPersianDigits(p.eatHours)} ساعت تغذیه`
                        : `${p.fastHours}h fast • ${p.eatHours}h eating`}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>


          <section className="card mb-4 p-4">
            <h3 className="m-0 text-sm font-black">{isFa ? 'ثبت آب و وعده‌ها' : 'Log water and meals'}</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link to="/hydration" className="flex min-h-11 items-center justify-center rounded-xl bg-blue-500/10 px-2 text-center text-xs font-bold">{isFa ? 'ثبت و مشاهده آب' : 'Water log'}</Link>
              <Link to="/nutrition" className="flex min-h-11 items-center justify-center rounded-xl bg-blue-500/10 px-2 text-center text-xs font-bold">{isFa ? 'ثبت و مشاهده وعده‌ها' : 'Meal log'}</Link>
            </div>
          </section>
        </>
      )}

      {!enabled && (fastingState.history.length > 0 || sessions.length > 0) && (
        <FastingHistory history={fastingState.history} isFa={isFa} now={now} sessions={sessions} weights={S?.bodyweight} unit={S?.unit} />
      )}

      {sheet && (
        <FastingSetupSheet
          onClose={() => setSheet(null)}
          onConfirm={confirmSheet}
          initialMode="past"
          initialProtocolId={sheet.protocolId || protocolId}
          initialStartMs={sheet.startMs}
          initialReminder={fastingState.reminder}
          initialIsFasting={w?.phase !== 'eat'}
        />
      )}
    </div>
  )
}

function ClockGrid({ cells }) {
  return (
    <div className="mt-2.5 grid gap-2" style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}>
      {cells.map(cell => (
        <div
          key={cell.label}
          className="rounded-xl border border-black/5 dark:border-white/5 bg-blue-500/10 px-2 py-2 text-center min-w-0"
        >
          <div className="flex items-center justify-center gap-1 text-[9.5px] font-bold text-[var(--label-3)]">
            <Icon name={cell.icon} style={{ fontSize: 10 }} className="shrink-0" />
            <span className="truncate">{cell.label}</span>
          </div>
          <div className="text-[12px] font-black text-[var(--label)] tabular-nums mt-0.5 whitespace-nowrap">
            {cell.value}
          </div>
        </div>
      ))}
    </div>
  )
}

function SmallIconButton({ onClick, icon, label, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`w-11 h-11 flex items-center justify-center rounded-xl border border-black/5 dark:border-white/5 bg-blue-500/10 transition-colors cursor-pointer shrink-0 ${
        danger ? 'text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10' : 'text-[var(--label-3)] hover:text-blue-600 hover:bg-blue-500/10'
      }`}
    >
      <Icon name={icon} style={{ fontSize: 13 }} />
    </button>
  )
}
