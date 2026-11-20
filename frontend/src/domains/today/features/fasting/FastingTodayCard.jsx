import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  normalizeFasting,
  protocolById,
  fastingWindow,
  fastingEnabled,
  formatClock,
  fmtHMS,
  fmtHM,
  getAutophagyPhase,
} from '@domains/nutrition/lib/fasting/fasting.js'
import FastingStatusBadge from './FastingStatusBadge.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

// The Today card is a two-column glance: a state-coloured progress ring on one side, the
// countdown and its absolute end clock on the other, and one next action. Window clocks,
// protocol choice, phases and corrections live on /fasting.
const TONES = {
  idle: {
    ring: 'text-slate-400 dark:text-slate-500',
    accent: 'text-slate-500 dark:text-slate-300',
    glow: 'bg-slate-400',
    tile: 'from-slate-500/10 to-slate-500/5 text-slate-600 dark:text-slate-300',
  },
  fasting: {
    ring: 'text-purple-500',
    accent: 'text-purple-600 dark:text-purple-400',
    glow: 'bg-purple-500',
    tile: 'from-purple-500/15 to-purple-500/5 text-purple-600 dark:text-purple-300',
  },
  goal: {
    ring: 'text-amber-500',
    accent: 'text-amber-600 dark:text-amber-400',
    glow: 'bg-amber-500',
    tile: 'from-amber-500/15 to-amber-500/5 text-amber-600 dark:text-amber-300',
  },
  eating: {
    ring: 'text-emerald-500',
    accent: 'text-emerald-600 dark:text-emerald-400',
    glow: 'bg-emerald-500',
    tile: 'from-emerald-500/15 to-emerald-500/5 text-emerald-600 dark:text-emerald-300',
  },
  eatingOver: {
    ring: 'text-slate-400 dark:text-slate-500',
    accent: 'text-slate-500 dark:text-slate-400',
    glow: 'bg-slate-400',
    tile: 'from-slate-500/10 to-slate-500/5 text-slate-600 dark:text-slate-300',
  },
  stale: {
    ring: 'text-rose-500',
    accent: 'text-rose-600 dark:text-rose-400',
    glow: 'bg-rose-500',
    tile: 'from-rose-500/15 to-rose-500/5 text-rose-600 dark:text-rose-300',
  },
}

function ProgressRing({ pct, isFa, tone, label, footer }) {
  const size = 92
  const stroke = 7
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-black/[0.06] dark:stroke-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="currentColor"
          className={`${tone.ring} transition-all duration-700`}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (circumference * clamped) / 100}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={`text-[19px] font-black tabular-nums ${tone.accent}`}>{label}</span>
        <span className="mt-1 text-[9px] font-bold text-[var(--label-3)]">{footer}</span>
      </div>
    </div>
  )
}

export default function FastingTodayCard({ S }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const user = useStore(s => s.user)

  const enabled = fastingEnabled(S, user)
  const fastingState = normalizeFasting(S?.fasting)
  const protocolId = fastingState.protocol
  const activeProtocol = protocolById(protocolId)

  const [now, setNow] = useState(() => Date.now())

  const w = useMemo(
    () => fastingWindow(fastingState, now),
    [fastingState.protocol, fastingState.isFasting, fastingState.startTime, now]
  )
  const running = Boolean(w.startMs)

  useEffect(() => {
    if (!enabled || !running) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [enabled, running])

  if (!enabled) return null

  const openDetails = () => nav('/fasting')

  // A stale eating window is still "over", not a stale fast.
  const stateKey = w.phase === 'eat' && w.status === 'stale' ? 'eatingOver' : w.status
  const tone = TONES[stateKey] || TONES.idle
  const goalPct = isFa ? '٪' : '%'

  const countdownLabel = w.phase === 'eat'
    ? (w.goalReached
        ? (isFa ? 'پنجره غذا بیش از موعد باز مانده:' : 'Eating window over by:')
        : (isFa ? 'مانده تا پایان پنجره غذا:' : 'Eating window remaining:'))
    : (w.goalReached
        ? (isFa ? 'از هدف گذشته:' : 'Past the goal:')
        : (isFa ? 'مانده تا پایان فست:' : 'Fast remaining:'))

  const endClock = w.phase === 'fast'
    ? formatClock(w.endMs, { isFa, nowMs: now })
    : formatClock(w.eatEndMs, { isFa, nowMs: now })

  const endLine = w.phase === 'fast'
    ? (w.goalReached
        ? (isFa ? `هدف در ${endClock.text} تکمیل شد` : `Goal reached at ${endClock.text}`)
        : (isFa ? `پایان فست: ${endClock.text}` : `Fast ends: ${endClock.text}`))
    : (w.goalReached
        ? (isFa ? `پنجره غذا در ${endClock.text} تمام شد` : `Eating ended at ${endClock.text}`)
        : (isFa ? `پایان پنجره غذا: ${endClock.text}` : `Eating ends: ${endClock.text}`))

  const idleEnd = formatClock(now + activeProtocol.fastHours * 3600000, { isFa, nowMs: now })
  const idleEatEnd = formatClock(now + (activeProtocol.fastHours + activeProtocol.eatHours) * 3600000, { isFa, nowMs: now })
  const currentPhase = w.phase === 'fast' ? getAutophagyPhase(w.elapsedMs / 3600000) : null

  return (
    <div
      className="card purple"
      data-tone="purple"
      onClick={openDetails}
      style={{ padding: '14px', marginBottom: 16, position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
    >
      <div
        aria-hidden="true"
        className={`card-decor rounded-full ${tone.glow}`}
        style={{ width: 150, height: 150, insetInlineEnd: -55, top: -65, opacity: 0.12, filter: 'blur(26px)' }}
      />

      <div className="relative">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="timer" tone="purple" size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="m-0 text-sm font-black text-[var(--label)] leading-tight truncate">
                {isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
              </h3>
              <FastingStatusBadge status={stateKey} isFa={isFa} />
            </div>
            <p className="text-[11.5px] text-[var(--label-2)] m-0 mt-1 truncate">
              {isFa ? `پروتکل ${activeProtocol.labelFa}` : `${activeProtocol.fastHours}:${activeProtocol.eatHours} protocol`}
            </p>
          </div>
          <button
            type="button"
            onClick={e => { e.stopPropagation(); openDetails() }}
            title={isFa ? 'جزئیات فستینگ' : 'Fasting details'}
            aria-label={isFa ? 'جزئیات فستینگ' : 'Fasting details'}
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
          </button>
        </div>

        {running ? (
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-[var(--label-3)] truncate">
                {countdownLabel}
              </div>
              <div
                className={`mt-1 text-[26px] font-black font-mono tabular-nums tracking-tight leading-none truncate ${
                  w.goalReached ? tone.accent : 'text-[var(--label)]'
                }`}
              >
                {w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHMS(w.remainingMs, isFa)}
              </div>
              <div className={`mt-1.5 text-[11px] font-bold truncate ${tone.accent}`}>
                {endLine}
                {currentPhase && (
                  <span className="ms-1.5 opacity-80 font-medium text-[10.5px]">
                    • {isFa ? currentPhase.titleFa : currentPhase.titleEn}
                  </span>
                )}
              </div>
            </div>

            <ProgressRing
              pct={w.pct}
              isFa={isFa}
              tone={tone}
              label={`${toPersianDigits(w.pct)}${goalPct}`}
              footer={isFa ? 'سپری شده' : 'elapsed'}
            />
          </div>
        ) : (
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-[var(--label-3)] truncate">
                {isFa ? 'اگر الان شروع کنی:' : 'If you start now:'}
              </div>
              <div className="mt-1 text-[26px] font-black tabular-nums tracking-tight leading-none text-[var(--label)] truncate">
                {idleEnd.text}
              </div>
              <div className={`mt-1.5 text-[11px] font-bold truncate ${tone.accent}`}>
                {isFa
                  ? `پایان ناشتایی • ${toPersianDigits(activeProtocol.eatHours)} ساعت پنجره غذا`
                  : `Fast ends • ${activeProtocol.eatHours}h eating window`}
              </div>
            </div>

            <div
              className={`w-[88px] h-[88px] rounded-2xl flex flex-col items-center justify-center leading-none bg-gradient-to-br ${tone.tile} shrink-0`}
            >
              <span className="text-[22px] font-black tabular-nums">{activeProtocol.shortFa}</span>
              <span className="mt-1.5 text-[9.5px] font-bold opacity-80">
                {isFa ? 'ساعت ناشتایی' : `${activeProtocol.fastHours}h fast`}
              </span>
            </div>
          </div>
        )}

        {stateKey === 'stale' && (
          <div className="mt-2.5 px-2.5 py-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
            {isFa
              ? 'این فست بیش از ۲۶ ساعت است؛ برای اصلاح ساعت روی کارت بزنید.'
              : 'Fast over 26 hours. Tap card to adjust start time.'}
          </div>
        )}
      </div>
    </div>
  )
}
