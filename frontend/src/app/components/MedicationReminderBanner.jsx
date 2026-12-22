import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@shared/api/api.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { reminderTimes, scheduledOn } from '@domains/nutrition/lib/medication/schedule.js'
import { localIntake, localReminders } from '@domains/nutrition/lib/medication/local-routine.js'

const DISMISS_PREFIX = 'biopod_med_banner_seen_'
const SNOOZE_PREFIX = 'biopod_med_banner_snooze_'
const WINDOW_MINUTES = 15
const SNOOZE_WINDOW_MS = 60 * 60_000

function isMedicationNotifEnabled() {
  try {
    const saved = JSON.parse(localStorage.getItem('biopod_notification_filters') || '{}')
    return saved.medication !== false
  } catch {
    return true
  }
}

function readSnoozeUntil(key) {
  try {
    const raw = Number(sessionStorage.getItem(key) || 0)
    return Number.isFinite(raw) && raw > 0 ? raw : 0
  } catch {
    return 0
  }
}

function findDueMedication(items, takenIds, today, nowMs = Date.now()) {
  const nowDate = new Date(nowMs)
  const nowMin = nowDate.getHours() * 60 + nowDate.getMinutes()
  for (const row of items) {
    if (!row || row.active === false || row.kind === 'supplement' || !row.name) continue
    if (takenIds.has(row.id) || !scheduledOn(row, today)) continue
    const slots = reminderTimes(row)
    for (const slotTime of slots) {
      const dismissKey = `${DISMISS_PREFIX}${row.id}_${today}_${slotTime}`
      const snoozeKey = `${SNOOZE_PREFIX}${row.id}_${today}_${slotTime}`
      try {
        if (sessionStorage.getItem(dismissKey) === '1') continue
      } catch { /* ignore */ }

      const snoozeUntil = readSnoozeUntil(snoozeKey)
      if (snoozeUntil > 0) {
        if (nowMs < snoozeUntil) continue
        if (nowMs > snoozeUntil + SNOOZE_WINDOW_MS) continue
        return { ...row, dueTime: slotTime, dismissKey, snoozeKey, snoozed: true }
      }

      const targetMin = Number(slotTime.slice(0, 2)) * 60 + Number(slotTime.slice(3))
      const diff = nowMin - targetMin
      if (diff < 0 || diff > WINDOW_MINUTES) continue
      return { ...row, dueTime: slotTime, dismissKey, snoozeKey, snoozed: false }
    }
  }
  return null
}

export default function MedicationReminderBanner({ disabled = false }) {
  const nav = useNavigate()
  const userId = useStore(s => s.user?.id)
  const isGhost = useStore(s => s.isGhost)
  const [dueItem, setDueItem] = useState(null)
  const snoozeTimerRef = useRef(null)
  const checkDueRef = useRef(null)
  const isFa = baseLang(getLang()) === 'fa'

  useEffect(() => {
    if (disabled || isGhost || !isMedicationNotifEnabled()) {
      setDueItem(null)
      return undefined
    }

    let alive = true
    const checkDue = async () => {
      const today = todayISO()
      try {
        if (!userId) {
          const items = localReminders()
          const takenIds = new Set(localIntake(today).map(r => r.id))
          if (alive) setDueItem(findDueMedication(items, takenIds, today))
          return
        }
        const res = await api('/api/medications/reminders?date=' + encodeURIComponent(today), { timeout: 6000 })
        if (!alive || !Array.isArray(res?.items)) return
        const takenIds = new Set((res.taken || []).map(r => r.id))
        setDueItem(findDueMedication(res.items, takenIds, today))
      } catch { /* silent background poll */ }
    }

    checkDueRef.current = checkDue
    checkDue()
    const timer = setInterval(checkDue, 60_000)
    return () => {
      alive = false
      clearInterval(timer)
      if (snoozeTimerRef.current) clearTimeout(snoozeTimerRef.current)
    }
  }, [disabled, isGhost, userId])

  if (!dueItem) return null

  const dismiss = () => {
    try {
      sessionStorage.setItem(dueItem.dismissKey, '1')
      sessionStorage.removeItem(dueItem.snoozeKey)
    } catch { /* ignore */ }
    setDueItem(null)
  }

  const snooze = minutes => {
    const until = Date.now() + minutes * 60_000
    try {
      sessionStorage.setItem(dueItem.snoozeKey, String(until))
    } catch { /* ignore */ }
    setDueItem(null)
    if (snoozeTimerRef.current) clearTimeout(snoozeTimerRef.current)
    snoozeTimerRef.current = setTimeout(() => {
      checkDueRef.current?.()
    }, minutes * 60_000 + 500)
  }

  const openMedications = () => {
    dismiss()
    nav('/nutrition?section=medications')
  }

  const displayTime = dueItem.dueTime || dueItem.time

  return (
    <div
      role="status"
      aria-live="polite"
      dir={isFa ? 'rtl' : 'ltr'}
      className="fixed inset-x-3 top-3 z-[85] mx-auto max-w-md rounded-2xl border border-indigo-500/35 bg-[var(--surface)]/95 p-3 shadow-xl backdrop-blur-md"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white">
          <Icon name="pill" size={16} />
        </span>
        <div className="min-w-0 flex-1 text-start">
          <div className="text-[12.5px] font-black text-[var(--label)] truncate">
            {isFa ? `یادآور دارو: ${dueItem.name}` : `Medication due: ${dueItem.name}`}
          </div>
          <div className="text-[11px] font-medium text-[var(--label-2)] tabular-nums">
            {isFa ? `نوبت ساعت ${toPersianDigits(displayTime)}` : `Scheduled for ${displayTime}`}
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={isFa ? 'بستن' : 'Dismiss'}
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-black/5 dark:bg-white/10 text-[var(--label-2)] cursor-pointer"
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={openMedications}
          className="flex-1 rounded-xl bg-indigo-600 px-3 py-2 text-[11px] font-black text-white cursor-pointer hover:bg-indigo-700"
        >
          {isFa ? 'ثبت مصرف' : 'Log dose'}
        </button>
        <button
          type="button"
          onClick={() => snooze(15)}
          className="rounded-xl border border-black/10 dark:border-white/15 bg-[var(--surface-2)] px-2.5 py-2 text-[11px] font-bold text-[var(--label)] cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 tabular-nums"
        >
          {isFa ? '۱۵ دق دیگر' : 'Snooze 15m'}
        </button>
        <button
          type="button"
          onClick={() => snooze(30)}
          className="rounded-xl border border-black/10 dark:border-white/15 bg-[var(--surface-2)] px-2.5 py-2 text-[11px] font-bold text-[var(--label)] cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 tabular-nums"
        >
          {isFa ? '۳۰ دق دیگر' : 'Snooze 30m'}
        </button>
      </div>
    </div>
  )
}
