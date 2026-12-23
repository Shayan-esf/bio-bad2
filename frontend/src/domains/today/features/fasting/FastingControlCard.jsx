import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  normalizeFasting,
  protocolById,
  fastingWindow,
  fastingEnabled,
  formatClock,
} from '@domains/nutrition/lib/fasting/fasting.js'
import { useFastingActions } from '@domains/today/features/fasting/useFasting.js'
import FastingStatusBadge from '@domains/today/features/fasting/FastingStatusBadge.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Switch } from '@shared/ui/controls.jsx'

// The diet page keeps the on/off switch and a one-line status only — protocol choice, clocks,
// phases and corrections live on the /fasting details page.
export default function FastingControlCard({ S, className = '' }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const user = useStore(s => s.user)
  const actions = useFastingActions()

  const enabled = fastingEnabled(S, user)
  const fastingState = normalizeFasting(S?.fasting)
  const protocolId = fastingState.protocol
  const activeProtocol = protocolById(protocolId)
  const hasSession = Boolean(fastingState.startTime)

  const [now, setNow] = useState(() => Date.now())

  const w = enabled ? fastingWindow(fastingState, now) : null
  const running = Boolean(w?.startMs)

  useEffect(() => {
    if (!running) return
    let timer = null
    const start = () => {
      if (timer || document.hidden) return
      timer = setInterval(() => setNow(Date.now()), 1000)
    }
    const stop = () => {
      if (!timer) return
      clearInterval(timer)
      timer = null
    }
    const onVisibility = () => {
      if (document.hidden) {
        stop()
      } else {
        setNow(Date.now())
        start()
      }
    }
    start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [running])

  const status = w?.status
  const badgeStatus = w?.phase === 'eat' && status === 'stale' ? 'eatingOver' : status

  const statusLine = !w || status === 'idle'
    ? (isFa
        ? `پروتکل ${activeProtocol.labelFa} • ${toPersianDigits(activeProtocol.fastHours)} ساعت ناشتایی`
        : `${activeProtocol.fastHours}h fast • ${activeProtocol.eatHours}h eating`)
    : w.phase === 'fast'
      ? (isFa ? `پایان فست ${formatClock(w.endMs, { isFa, nowMs: now }).text}` : `Fast ends ${formatClock(w.endMs, { isFa, nowMs: now }).text}`)
      : (isFa ? `پایان پنجره غذا ${formatClock(w.eatEndMs, { isFa, nowMs: now }).text}` : `Eating ends ${formatClock(w.eatEndMs, { isFa, nowMs: now }).text}`)

  const primary = !w || status === 'idle'
    ? { label: t("Start now"), icon: 'play', onClick: () => actions.startNow(protocolId), tone: 'bg-emerald-600 hover:bg-emerald-700' }
    : w.phase === 'fast'
      ? { label: t("End fast & eat"), icon: 'utensils', onClick: actions.endFast, tone: 'bg-emerald-600 hover:bg-emerald-700' }
      : { label: t("Start next fast"), icon: 'timer', onClick: () => actions.startNow(protocolId), tone: 'bg-emerald-600 hover:bg-emerald-700' }

  return (
    <div className={`card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 shadow-sm ${className}`} data-tone="emerald">
      <div className="flex items-start gap-3">
        <CardIcon name="timer" tone="emerald" size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="!m-0 !text-sm !font-black leading-tight text-[var(--label)]">{t("Intermittent Fasting")}</h2>
            {enabled && <FastingStatusBadge status={badgeStatus} isFa={isFa} />}
          </div>
          <p className="text-xs text-[var(--label-2)] m-0 mt-1 leading-relaxed">
            {enabled
              ? statusLine
              : (t("Turn it on and a fasting timer appears on Today."))}
          </p>
        </div>
        <Switch checked={enabled} onChange={() => (enabled ? actions.disable() : actions.enable())} aria-label={t("Enable fasting")} />
      </div>

      {!enabled && hasSession && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2">
          <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
            {t("You have a saved session; turning it on resumes it.")}
          </span>
          <button
            type="button"
            onClick={actions.resetFast}
            className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 whitespace-nowrap cursor-pointer"
          >
            {t("Reset")}
          </button>
        </div>
      )}

      {enabled && (
        <div className="mt-3 flex items-stretch gap-2">
          <button
            type="button"
            onClick={primary.onClick}
            className={`flex-1 min-w-0 py-2.5 px-3 rounded-xl text-xs font-black text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] ${primary.tone}`}
          >
            <Icon name={primary.icon} style={{ fontSize: 12 }} className="shrink-0" />
            <span className="truncate">{primary.label}</span>
          </button>
          <button
            type="button"
            onClick={() => nav('/fasting')}
            className="py-2.5 px-3 rounded-xl text-xs font-black border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1"
          >
            <span>{t("Details")}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
          </button>
        </div>
      )}
    </div>
  )
}
