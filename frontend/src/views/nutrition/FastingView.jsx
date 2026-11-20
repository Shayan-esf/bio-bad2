import { useEffect, useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  FASTING_PROTOCOLS,
  AUTOPHAGY_PHASES,
  normalizeFasting,
  protocolById,
  fastingWindow,
  fastingEnabled,
  formatClock,
  fmtHMS,
  fmtHM,
  getAutophagyPhase,
} from '@domains/nutrition/lib/fasting/fasting.js'
import { useFastingActions } from '@domains/today/features/fasting/useFasting.js'
import FastingSetupSheet from '@domains/today/features/fasting/FastingSetupSheet.jsx'
import FastingStatusBadge from '@domains/today/features/fasting/FastingStatusBadge.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const PURPLE = '#8B5CF6'
const EMERALD = '#059669'

// Everything the Today card keeps out of sight: live window clocks, protocol choice, phase
// timeline and the correction/reset controls.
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

  const w = useMemo(
    () => fastingWindow(fastingState, now),
    [fastingState.protocol, fastingState.isFasting, fastingState.startTime, now]
  )
  const running = Boolean(w.startMs)

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [running])

  const openPast = () => setSheet({ startMs: Date.now() })
  const openEdit = () => setSheet({ startMs: w?.startMs || Date.now(), protocolId })
  const confirmSheet = ({ protocol, startMs, reminder }) => {
    actions.startAt(startMs, protocol, { reminder, isFasting: w?.phase !== 'eat' })
    setSheet(null)
  }

  const status = w.status
  const badgeStatus = w.phase === 'eat' && status === 'stale' ? 'eatingOver' : status
  const goalPct = isFa ? '٪' : '%'
  const currentPhase = w.phase === 'fast' ? getAutophagyPhase(w.elapsedMs / 3600000) : null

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
        { icon: 'utensils', label: isFa ? 'پایان غذا' : 'Eating ends', value: formatClock(w.eatEndMs, { isFa, nowMs: now }).text },
      ]
    : [
        { icon: 'utensils', label: isFa ? 'شروع غذا' : 'Eating started', value: formatClock(w.startMs, { isFa, nowMs: now }).text },
        { icon: 'timer', label: isFa ? 'پایان پنجره غذا' : 'Eating ends', value: formatClock(w.eatEndMs, { isFa, nowMs: now }).text },
      ]

  const idlePreview = [
    { icon: 'timer', label: isFa ? 'پایان فست' : 'Fast ends', value: formatClock(now + activeProtocol.fastHours * 3600000, { isFa, nowMs: now }).text },
    { icon: 'utensils', label: isFa ? 'پایان پنجره غذا' : 'Eating ends', value: formatClock(now + (activeProtocol.fastHours + activeProtocol.eatHours) * 3600000, { isFa, nowMs: now }).text },
  ]

  const protocolLine = isFa
    ? `پروتکل ${activeProtocol.labelFa} • ${toPersianDigits(activeProtocol.fastHours)} ساعت ناشتایی`
    : `${activeProtocol.fastHours}h fast • ${activeProtocol.eatHours}h eating window`

  return (
    <div className="narrow pb-24" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      <PageHeader
        title={isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
        subtitle={isFa ? 'پروتکل، پنجره غذا و فازهای ناشتایی' : 'Protocol, eating window and fasting phases'}
        icon="timer"
        iconColor="purple"
        iconSize="lg"
        backTo="/home"
        actions={enabled ? (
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
            <CardIcon name="timer" tone="purple" size="md" />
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
            className="mt-3 w-full py-2.5 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-500 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Icon name="play" style={{ fontSize: 12 }} />
            <span>{isFa ? 'فعال کردن فستینگ' : 'Enable fasting'}</span>
          </button>
        </div>
      )}

      {enabled && (
        <>
          <div
            className="card purple"
            data-tone="purple"
            style={{ padding: 16, marginBottom: 16, position: 'relative', overflow: 'hidden' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="timer" tone="purple" size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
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
                <div className="mt-4">
                  <div className="text-[11px] font-bold text-[var(--label-3)]">{countdownLabel}</div>
                  <div className="mt-1 flex items-end justify-between gap-3">
                    <span className="text-[34px] font-black font-mono tabular-nums tracking-tight leading-none text-[var(--label)]">
                      {w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHMS(w.remainingMs, isFa)}
                    </span>
                    <span
                      className={`text-xs font-black ${w.phase === 'fast' ? 'text-purple-600 dark:text-purple-400' : 'text-emerald-600 dark:text-emerald-400'}`}
                    >
                      {toPersianDigits(w.pct)}{goalPct}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, w.pct)}%`,
                        background: w.phase === 'fast' ? PURPLE : EMERALD,
                      }}
                    />
                  </div>
                </div>

                <ClockGrid cells={windowCells} />

                {status === 'stale' && (
                  <div className="mt-3 p-2 rounded-xl border border-rose-500/25 bg-rose-500/10 text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                    {isFa
                      ? 'این فست بیش از ۲۶ ساعت است؛ فراموش کردی تمامش کنی؟ ساعت شروع را اصلاح کن یا پنجره غذا را شروع کن.'
                      : 'This fast is over 26 hours old — did you forget to close it? Correct the start or open the eating window.'}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={w.phase === 'fast' ? actions.endFast : () => actions.startNow(protocolId)}
                    className={`flex-1 min-w-0 py-2.5 px-3 rounded-xl text-xs font-black text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] ${
                      w.phase === 'fast' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-purple-600 hover:bg-purple-500'
                    }`}
                  >
                    <Icon name={w.phase === 'fast' ? 'utensils' : 'timer'} style={{ fontSize: 12 }} className="shrink-0" />
                    <span className="truncate">
                      {w.phase === 'fast'
                        ? (isFa ? 'پایان ناشتایی و شروع غذا' : 'End fast & eat')
                        : (isFa ? 'شروع فست بعدی' : 'Start next fast')}
                    </span>
                  </button>
                  <SmallIconButton onClick={openEdit} icon="clock" label={isFa ? 'اصلاح ساعت شروع' : 'Correct start'} />
                  <SmallIconButton onClick={actions.resetFast} icon="reset" label={isFa ? 'ریست فست' : 'Reset fast'} danger />
                </div>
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
                    onClick={() => actions.startNow(protocolId)}
                    className="flex-1 min-w-0 py-2.5 px-3 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-500 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Icon name="play" style={{ fontSize: 12 }} className="shrink-0" />
                    <span className="truncate">{isFa ? 'شروع از الان' : 'Start now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={openPast}
                    className="py-2.5 px-3 rounded-xl text-xs font-black border border-black/5 dark:border-white/5 bg-black/[0.03] dark:bg-white/[0.04] text-[var(--label-2)] hover:text-purple-600 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isFa ? 'از ساعتی که شروع کردم' : 'I started earlier'}
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
            <div className="flex items-center gap-2 mb-1">
              <CardIcon name="timer" tone="purple" size="sm" />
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
                        ? 'border-purple-500/60 bg-purple-500/10'
                        : 'border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.03]'
                    } ${running ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-purple-500/40'}`}
                  >
                    <div className={`text-xs font-black ${active ? 'text-purple-600 dark:text-purple-400' : 'text-[var(--label)]'}`}>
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

          <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
            <div className="flex items-center gap-2 mb-1">
              <CardIcon name="flame" tone="purple" size="sm" />
              <h3 className="m-0 text-sm font-black text-[var(--label)]">{isFa ? 'فازهای فست' : 'Fasting phases'}</h3>
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0 mb-3">
              {isFa ? 'بدن در هر بازه از ناشتایی چه می‌کند.' : 'What the body does as the fast goes on.'}
            </p>
            <div className="flex flex-col gap-1">
              {AUTOPHAGY_PHASES.map(p => {
                const active = currentPhase?.phase === p.phase
                const range = p.untilHours === Infinity
                  ? (isFa ? `${toPersianDigits(p.minHours)}+ ساعت` : `${p.minHours}h+`)
                  : (isFa
                      ? `${toPersianDigits(p.minHours)}–${toPersianDigits(p.untilHours)} ساعت`
                      : `${p.minHours}–${p.untilHours}h`)
                return (
                  <div
                    key={p.phase}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border ${
                      active ? 'border-purple-500/40 bg-purple-500/10' : 'border-transparent'
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${p.badgeBg}`}>
                      <Icon name={p.icon} style={{ fontSize: 14 }} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-black truncate ${active ? p.color : 'text-[var(--label)]'}`}>
                          {isFa ? p.titleFa : p.titleEn}
                        </span>
                        <span className="text-[10px] font-bold text-[var(--label-3)] whitespace-nowrap shrink-0">{range}</span>
                      </div>
                      <p className="text-[10.5px] text-[var(--label-2)] m-0 mt-0.5">
                        {isFa ? p.descFa : p.descEn}
                      </p>
                    </div>
                    {active && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-purple-600 text-white whitespace-nowrap shrink-0">
                        {isFa ? 'الان' : 'Now'}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </>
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
          className="rounded-xl border border-black/5 dark:border-white/5 bg-black/[0.03] dark:bg-white/[0.04] px-2 py-2 text-center min-w-0"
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
      className={`w-9 h-9 flex items-center justify-center rounded-xl border border-black/5 dark:border-white/5 bg-black/[0.03] dark:bg-white/[0.04] transition-colors cursor-pointer shrink-0 ${
        danger ? 'text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10' : 'text-[var(--label-3)] hover:text-purple-600 hover:bg-purple-500/10'
      }`}
    >
      <Icon name={icon} style={{ fontSize: 13 }} />
    </button>
  )
}
