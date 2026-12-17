import CareFacts from '../CareFacts.jsx'
import CareReading, { CareSymbol } from '../CareReading.jsx'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  fastingEnabled,
  fastingWindow,
  formatClock,
  fmtHMS,
  fmtHM,
} from '@domains/nutrition/lib/fasting/fasting.js'
import FastingProgressRing from './FastingProgressRing.jsx'
import { CardHeader } from '@shared/ui'

const TONES = {
  idle: {
    card: 'blue',
    ring: 'blue',
    text: 'text-sky-700 dark:text-sky-300',
    heroBg: 'bg-sky-500/[0.08]',
  },
  fasting: {
    card: 'blue',
    ring: 'blue',
    text: 'text-sky-700 dark:text-sky-300',
    heroBg: 'bg-sky-500/[0.08]',
  },
  goal: {
    card: 'amber',
    ring: 'amber',
    text: 'text-amber-800 dark:text-amber-300',
    heroBg: 'bg-amber-500/[0.09]',
  },
  stale: {
    card: 'rose',
    ring: 'rose',
    text: 'text-rose-700 dark:text-rose-300',
    heroBg: 'bg-rose-500/[0.09]',
  },
  eating: {
    card: 'mint',
    ring: 'mint',
    text: 'text-emerald-800 dark:text-emerald-300',
    heroBg: 'bg-emerald-500/[0.08]',
  },
  eatingOver: {
    card: 'slate',
    ring: 'slate',
    text: 'text-[var(--label-2)]',
    heroBg: 'bg-black/[0.04] dark:bg-white/[0.06]',
  },
}

export default function FastingTodayCard({ care } = {}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const fasting = useStore(s => s.S?.fasting)
  const enabled = useStore(s => fastingEnabled(s.S, s.user))
  const [now, setNow] = useState(() => Date.now())
  const w = fastingWindow(fasting, now)
  const running = w.startMs !== null

  useEffect(() => {
    if (!enabled) return
    const timer = setInterval(() => setNow(Date.now()), running ? 1000 : 15000)
    return () => clearInterval(timer)
  }, [enabled, running])

  if (!enabled) return null

  const eating = w.phase === 'eat'
  const status = eating && w.status === 'stale' ? 'eatingOver' : w.status
  const tone = TONES[status] || TONES.fasting
  const protocolShort = isFa ? w.protocol.shortFa : w.protocol.id.replace('_', ':')
  const endAt = eating ? w.eatEndMs : w.endMs
  const endClock = formatClock(endAt ?? now + w.protocol.fastHours * 3600000, { isFa, nowMs: now })

  const phaseLabel = {
    idle: isFa ? `آماده شروع · پروتکل ${protocolShort}` : `Ready to start`,
    fasting: isFa ? `در حال ناشتایی` : `Fasting`,
    goal: isFa ? `هدف تکمیل شد` : `Goal reached`,
    stale: isFa ? `بیش از ۲۶ ساعت` : `Over 26h`,
    eating: isFa ? `پنجره تغذیه` : `Eating window`,
    eatingOver: isFa ? `پایان پنجره تغذیه` : `Eating window ended`,
  }[status]

  const countdownLabel = eating
    ? w.goalReached
      ? (isFa ? 'از پایان پنجره غذا گذشته' : 'Time past eating window')
      : (isFa ? 'مانده تا پایان پنجره غذا' : 'Eating window remaining')
    : w.goalReached
      ? (isFa ? 'از هدف گذشته' : 'Time past fasting goal')
      : (isFa ? 'مانده تا هدف ناشتایی' : 'Time to fasting goal')

  const endLabel = eating
    ? (isFa ? 'پایان بازه' : 'Window ends')
    : w.goalReached
      ? (isFa ? 'زمان هدف' : 'Goal at')
      : (isFa ? 'پایان ناشتایی' : 'Fast ends')

  const noteText = status === 'stale'
    ? (isFa ? 'اگر قبلاً ناشتایی را تمام کردی، زمان پایان را ثبت کن. ساعت شروع را هم می‌توانی از جزئیات اصلاح کنی.' : 'If you finished earlier, log your end time. You can also correct the start in Details.')
    : status === 'goal'
      ? (isFa ? 'می‌توانی پایان ناشتایی را ثبت کنی و پنجره غذا را باز کنی.' : 'You can log the end of your fast and open the eating window.')
      : status === 'eatingOver'
        ? (isFa ? 'وقتی آماده‌ای، ناشتایی بعدی را از جزئیات شروع کن.' : 'Start your next fast in Details when you’re ready.')
        : null

  return (
    <section
      className={`card ${tone.card} relative isolate mb-4 overflow-hidden p-4`}
      data-tone={tone.card}
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
    >
      {/* 1. Standardized Header Row */}
      <CardHeader
        title={isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
        subtitle={`${phaseLabel} · ${protocolShort}`}
        icon={eating ? 'utensils' : 'timer'}
        tone={tone.card}
        openLabel={isFa ? 'باز کردن فستینگ' : 'Open fasting'}
        onOpen={() => nav('/fasting')}
      />

      {care ? (
        <>
          <CareReading kind={eating ? 'eating' : 'fast'} isFa={isFa} progress={w.pct}
            label={running ? countdownLabel : (isFa ? 'هدف ناشتایی' : 'Fasting goal')}
            value={running
              ? (w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHMS(w.remainingMs, isFa))
              : (isFa ? toPersianDigits(w.protocol.fastHours) : w.protocol.fastHours)}
            unit={!running && (isFa ? 'ساعت' : 'hours')}>
            <CareSymbol name={eating ? 'clock' : 'hourglass'} />
          </CareReading>
          {noteText && <p className="care-fast-note">{noteText}</p>}
        </>
      ) : (
        <div className={`my-3 rounded-2xl ${tone.heroBg} p-3`}>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 text-start">
              {running ? (
                <>
                  <p className="m-0 text-xs font-semibold text-[var(--label-2)]">{countdownLabel}</p>
                  <p className="m-0 mt-1.5 text-start">
                    <bdi dir="ltr" className={`inline-block text-3xl font-black leading-none tabular-nums tracking-tight ${tone.text}`}>
                      {w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHMS(w.remainingMs, isFa)}
                    </bdi>
                  </p>
                </>
              ) : (
                <>
                  <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
                    {isFa ? 'پایان ناشتایی در صورت شروع الآن' : 'Fast ends if started now'}
                  </p>
                  <p className="m-0 mt-1.5 flex flex-wrap items-baseline gap-x-1.5 text-2xl font-black leading-none tabular-nums text-[var(--label)]">
                    <bdi dir="ltr">{endClock.time}</bdi>
                    {endClock.dayLabel && (
                      <span className="text-xs font-bold text-[var(--label-2)]">{endClock.dayLabel}</span>
                    )}
                  </p>
                </>
              )}
            </div>

            <div className={`shrink-0 ${tone.text}`}>
              <FastingProgressRing
                value={w.pct}
                tone={tone.ring}
                size="sm"
                label={eating
                  ? (isFa ? 'زمان سپری‌شدهٔ پنجره غذا' : 'Eating window elapsed')
                  : (isFa ? 'پیشرفت هدف ناشتایی' : 'Fasting goal progress')}
                isFa={isFa}
              />
            </div>
          </div>

          {noteText && (
            <p className={`m-0 mt-2.5 border-t border-black/[0.06] pt-2 text-xs font-medium leading-relaxed dark:border-white/[0.08] ${tone.text}`}>
              {noteText}
            </p>
          )}
        </div>
      )}

      {/* 3. Glanceable 3-Column Tiles */}
      {care ? (
        <CareFacts items={[
          { id: 'protocol', label: isFa ? 'پروتکل' : 'Protocol', icon: <CareSymbol name="cycle" />,
            value: <bdi dir="ltr">{protocolShort}</bdi> },
          { id: 'duration', label: running ? (isFa ? 'سپری‌شده' : 'Elapsed') : (isFa ? 'بازه غذا (ساعت)' : 'Eating (h)'),
            icon: <CareSymbol name="clock" />, value: <bdi dir="ltr">{running ? fmtHM(w.elapsedMs, isFa)
              : isFa ? toPersianDigits(w.protocol.eatHours) : w.protocol.eatHours}</bdi> },
          { id: 'end', label: [running ? endLabel : (isFa ? 'پایان با شروع الان' : 'End if started now'), endClock.dayLabel].filter(Boolean).join(' · '),
            icon: <CareSymbol name="flag" />, value: <bdi dir="ltr">{endClock.time}</bdi> },
        ]} />
      ) : (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'پروتکل' : 'Protocol'}
            </p>
            <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
              <bdi dir="ltr">{protocolShort}</bdi>
            </p>
          </li>

          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {running ? (isFa ? 'سپری‌شده' : 'Elapsed') : (isFa ? 'هدف ناشتایی' : 'Fast goal')}
            </p>
            <p className={`m-0 mt-1 truncate text-xs font-black tabular-nums ${running ? tone.text : 'text-[var(--label)]'}`}>
              {running
                ? <bdi dir="ltr">{fmtHM(w.elapsedMs, isFa)}</bdi>
                : (isFa ? `${toPersianDigits(w.protocol.fastHours)} ساعت` : `${w.protocol.fastHours}h`)}
            </p>
          </li>

          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {endLabel}
            </p>
            <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]" title={endClock.text}>
              <bdi dir="ltr">{endClock.time}</bdi>
              {endClock.dayLabel ? ` ${endClock.dayLabel}` : ''}
            </p>
          </li>
        </ul>
      )}
    </section>
  )
}
