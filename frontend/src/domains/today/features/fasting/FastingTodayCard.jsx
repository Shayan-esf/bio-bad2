import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  fastingEnabled,
  fastingWindow,
  formatClock,
  fmtHMS,
  fmtHM,
} from '@domains/nutrition/lib/fasting/fasting.js'
import FastingProgressRing from './FastingProgressRing.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { CardOpenButton } from '@shared/ui'

const TONES = {
  fasting: { card: 'blue', text: 'text-sky-700 dark:text-sky-300' },
  goal: { card: 'amber', text: 'text-amber-800 dark:text-amber-300' },
  stale: { card: 'rose', text: 'text-rose-700 dark:text-rose-300' },
  eating: { card: 'mint', text: 'text-emerald-800 dark:text-emerald-300' },
  eatingOver: { card: 'slate', text: 'text-[var(--label-2)]' },
}

export default function FastingTodayCard() {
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
  const endAt = eating ? w.eatEndMs : w.endMs
  const end = formatClock(endAt ?? now + w.protocol.fastHours * 3600000, { isFa, nowMs: now }).text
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
      ? (isFa ? 'هدف در' : 'Goal at')
      : (isFa ? 'پایان ناشتایی' : 'Fast ends')

  return (
    <section className={`card ${tone.card} relative mb-4 overflow-hidden p-4`} dir={isFa ? 'rtl' : 'ltr'}>
      <div className="relative flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <CardIcon name={eating ? 'utensils' : 'timer'} tone={tone.card} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-sm font-black text-[var(--label)]">{isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}</h3>
          <p className="m-0 mt-0.5 flex flex-wrap items-center gap-x-1 text-xs text-[var(--label-2)]">
            <span>{endLabel}</span>
            <bdi dir="ltr" className="font-bold text-[var(--label)]">{end}</bdi>
          </p>
        </div>
        <CardOpenButton
          label={isFa ? 'باز کردن فستینگ' : 'Open fasting'}
          onClick={() => nav('/fasting')}
          className="ms-auto"
        />
      </div>

      <div className="relative mt-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {running ? (
            <div className="space-y-2">
              <div>
                <p className="m-0 text-xs font-medium text-[var(--label-2)]">{countdownLabel}</p>
                <bdi dir="ltr" className={`mt-1 block text-3xl font-black leading-none tabular-nums tracking-tight ${tone.text}`}>
                  {w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHMS(w.remainingMs, isFa)}
                </bdi>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[var(--label-2)]">
              <span>{isFa ? 'پایان ناشتایی در صورت شروع الآن' : 'Fast ends if started now'}</span>
            </div>
          )}
        </div>
        <div className={`shrink-0 text-center ${isFa ? '' : 'order-first'} ${tone.text}`}>
          <FastingProgressRing
            value={w.pct}
            label={eating ? (isFa ? 'زمان سپری‌شدهٔ پنجره غذا' : 'Eating window elapsed') : (isFa ? 'پیشرفت هدف ناشتایی' : 'Fasting goal progress')}
            isFa={isFa}
          />
        </div>
      </div>
      {(status === 'stale' || status === 'goal' || status === 'eatingOver') && (
        <p className={`m-0 mt-2.5 text-xs leading-relaxed ${tone.text}`}>
          {status === 'stale'
            ? (isFa ? 'اگر قبلاً ناشتایی را تمام کردی، زمان پایان را ثبت کن. ساعت شروع را هم می‌توانی از جزئیات اصلاح کنی.' : 'If you finished earlier, log your end time. You can also correct the start in Details.')
            : status === 'goal'
              ? (isFa ? 'می‌توانی پایان ناشتایی را ثبت کنی و پنجره غذا را باز کنی.' : 'You can log the end of your fast and open the eating window.')
              : (isFa ? 'وقتی آماده‌ای، ناشتایی بعدی را از جزئیات شروع کن.' : 'Start your next fast in Details when you’re ready.')}
        </p>
      )}

    </section>
  )
}
