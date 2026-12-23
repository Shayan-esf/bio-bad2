import { t } from '@shared/lib/i18n/i18n.js'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { useLogFeedback } from '@shared/hooks/useLogFeedback.js'
import { DailyIntakeCardHeader } from '@domains/nutrition/index.js'
import { useStore } from '@store/core/useStore.js'
import { courseProgress, reminderTimes, scheduledOn } from '@domains/nutrition/lib/medication/schedule.js'
import { formatDose } from '@domains/nutrition/lib/medication/dose.js'
import {
  doseStepSize,
  formatDoseNutrients,
  formatInventoryWarning,
  inventoryStatus,
  inventoryUnitLabel,
  resolveDoseNutrients,
} from '@domains/nutrition/lib/medication/inventory.js'
import { addNutritionEntry, removeNutritionEntry } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { localIntake, localReminders, setLocalIntake } from '@domains/nutrition/lib/medication/local-routine.js'
import MedicationDailyInsightsCard from './MedicationDailyInsightsCard.jsx'

const routineLink = '/nutrition?tab=settings&section=medications'
const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

function useDueReminders(items, isToday) {
  const [now, setNow] = useState(Date.now)
  const hasSchedule = isToday && items?.some(row => row.active && row.time)
  useEffect(() => {
    if (!hasSchedule) return
    const timer = setInterval(() => setNow(Date.now()), 15000)
    return () => clearInterval(timer)
  }, [hasSchedule])
  const due = new Set()
  if (!hasSchedule) return due
  const zones = new Map()
  for (const row of items) {
    if (!row || !row.active) continue
    const slots = reminderTimes(row)
    if (!slots.length) continue
    if (!zones.has(row.tz)) {
      try {
        zones.set(row.tz, new Intl.DateTimeFormat('en-GB', {
          timeZone: row.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).format(now))
      } catch { continue }
    }
    const nowMin = minutes(zones.get(row.tz))
    if (slots.some(slot => { const late = nowMin - minutes(slot); return late >= 0 && late < 10 })) {
      due.add(row.id)
    }
  }
  return due
}

function failureType(error) {
  if (error.data?.error === 'medication_reminder_missing') return 'removed'
  if (error.status === 401) return 'session'
  if (error.status === 403) return 'access'
  if (error.status === 404 || error.code === 'bad-response') return 'unavailable'
  if (navigator.onLine === false) return 'offline'
  return 'request'
}

function RoutineLink({ primary = false, children }) {
  return (
    <Link to={routineLink} aria-label={children} title={children}
      className={'inline-flex size-10 shrink-0 items-center justify-center rounded-xl no-underline transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 ' +
      (primary ? 'bg-blue-500/10 text-blue-700 hover:bg-blue-500/15 dark:text-blue-300' : 'bg-blue-500/10 text-blue-700 hover:bg-blue-500/15 dark:text-blue-300')}>
      <Icon name={primary ? 'plus' : 'gear'} size={14} />
      {primary && children}
    </Link>
  )
}

function DailyCard({ isFa, date, today, jump, access, renderSupplements, updateStore }) {
  const [data, setData] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [loadError, setLoadError] = useState(null)
  const [saveError, setSaveError] = useState(null)
  const [pendingId, setPendingId] = useState(null)
  const loggedFeedback = useLogFeedback(1000)
  const card = useRef(null)
  const tr = (fa, en) => (isFa ? fa : en)
  const local = access === 'guest'
  const isFuture = date > today
  const due = useDueReminders(data?.items, date === today)

  useEffect(() => {
    if (jump) card.current?.scrollIntoView?.({ block: 'center' })
  }, [jump])

  useEffect(() => {
    // A guest's routine lives on this device (MedicationSection keeps it there), so the card
    // reads it synchronously instead of asking a server that has no account to answer for.
    if (local) {
      setLoadError(null)
      setData({
        items: localReminders().filter(row => scheduledOn(row, date)),
        taken: localIntake(date),
      })
      return
    }
    if (access !== 'owner') return
    let active = true
    api('/api/medications/reminders?date=' + encodeURIComponent(date), { timeout: 8000 }).then(result => {
      if (!Array.isArray(result.items) || (result.taken !== undefined && !Array.isArray(result.taken))) {
        throw Object.assign(new Error('Invalid medication response'), { code: 'bad-response' })
      }
      if (active) setData({ items: result.items.filter(row => scheduledOn(row, date)), taken: result.taken || [] })
    }).catch(error => { if (active) setLoadError(failureType(error)) })
    return () => { active = false }
  }, [access, date, attempt, local])

  function reload() {
    setData(null)
    setLoadError(null)
    setSaveError(null)
    setAttempt(value => value + 1)
  }

  function syncNutritionQuota(row, taken) {
    if (!row || typeof updateStore !== 'function') return
    const resolved = resolveDoseNutrients(row)
    if (!resolved) return
    const syncId = `med-sync-${row.id}`
    const doseText = formatDose(row.dose, isFa)
    const step = doseStepSize(row.dose)
    const unitLabel = inventoryUnitLabel(row.dose, isFa, step)
    updateStore(s => {
      s.nutrition = removeNutritionEntry(s.nutrition, date, syncId)
      if (taken) {
        s.nutrition = addNutritionEntry(s.nutrition, date, {
          id: syncId,
          title: doseText ? `${row.name} (${doseText})` : row.name,
          type: resolved.creatineGrams > 0 && resolved.proteinGrams === 0 ? 'creatine' : 'protein',
          amount: step,
          unit: unitLabel,
          proteinGrams: resolved.proteinGrams,
          creatineGrams: resolved.creatineGrams,
          sourceMedicationId: row.id,
        })
      }
    })
  }

  async function setTaken(id, taken) {
    setPendingId(id)
    setSaveError(null)
    const row = [...(data?.items || []), ...(data?.taken || [])].find(item => item.id === id)
    if (local) {
      try {
        if (row) {
          const nextTaken = setLocalIntake(date, row, taken)
          setData({
            items: localReminders().filter(item => scheduledOn(item, date)),
            taken: nextTaken,
          })
          syncNutritionQuota(row, taken)
          if (taken) loggedFeedback.trigger(id)
        }
      } finally { setPendingId(null) }
      return
    }
    try {
      const result = await api('/api/medications/intake', {
        method: 'PUT', timeout: 8000, body: JSON.stringify({ id, date, taken }),
      })
      if (!Array.isArray(result.taken)) throw Object.assign(new Error('Invalid intake response'), { code: 'bad-response' })
      setData(current => ({
        items: Array.isArray(result.items) ? result.items.filter(item => scheduledOn(item, date)) : current.items,
        taken: result.taken,
      }))
      syncNutritionQuota(row, taken)
      if (taken) loggedFeedback.trigger(id)
    } catch (error) { setSaveError({ id, taken, type: failureType(error) }) }
    finally { setPendingId(null) }
  }

  const logged = new Map(data?.taken.map(row => [row.id, row]))
  const rows = new Map(data?.items.map(row => [row.id, row]))
  for (const row of logged.values()) {
    const current = rows.get(row.id)
    rows.set(row.id, current
      ? {
          ...row,
          kind: date === today ? current.kind : (row.kind ?? current.kind),
          dose: row.dose ?? current.dose,
          inventory: current.inventory,
          nutrients: row.nutrients ?? current.nutrients,
        }
      : row)
  }
  const ordered = [...rows.values()].sort((a, b) => (a.time || '99').localeCompare(b.time || '99'))

  const medications = ordered.filter(row => row.kind !== 'supplement')
  const supplements = ordered.filter(row => row.kind === 'supplement')
  const loggedMedications = medications.filter(row => logged.has(row.id)).length

  const issueText = {
    session: t("Sign in again to access your medication log."),
    access: t("Medication logging is available in your own account."),
    unavailable: t("The medication log service is unavailable on this server."),
    offline: t("You are offline. Try again after reconnecting."),
    removed: t("This medication was removed. Refresh the list."),
    request: t("Could not reach the medication log service."),
  }
  const retryClass = 'inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-bold text-blue-700 hover:bg-blue-500/10 dark:text-blue-300'

  const renderRows = entries => (
    <ul className="m-0 list-none space-y-1.5 p-0">
      {entries.map(row => {
        const checked = logged.has(row.id)
        const justLogged = checked && loggedFeedback.isActive(row.id)
        const saving = pendingId === row.id
        const dueNow = !checked && due.has(row.id)
        const failed = saveError?.id === row.id
        const doseText = formatDose(row.dose, isFa)
        const slots = reminderTimes(row)
        const timeText = slots.length ? slots.map(s => (isFa ? toPersianDigits(s) : s)).join(isFa ? '، ' : ', ') : ''
        const invStatus = inventoryStatus(row)
        const invWarning = formatInventoryWarning(row, isFa)
        const courseInfo = courseProgress(row, date)
        return (
          <li key={row.id} className={'rounded-xl border transition-all duration-200 ' + (justLogged
            ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/25 shadow-xs'
            : checked || dueNow
              ? 'border-blue-500/25 bg-blue-500/5'
              : 'border-[var(--sep)]')}>
            <label className="relative flex min-h-12 cursor-pointer items-center gap-2.5 px-2.5 py-2 has-disabled:cursor-default has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue-500">
              <input type="checkbox" className="sr-only" checked={checked} aria-label={tr('مصرف ' + row.name, 'Intake for ' + row.name)}
                disabled={pendingId !== null || isFuture} onChange={event => setTaken(row.id, event.target.checked)} />
              <span aria-hidden="true" className={'flex size-6 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 ' + (justLogged
                ? 'scale-110 border-emerald-600 bg-emerald-600 text-white shadow-xs'
                : checked
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-blue-500/40 text-blue-700 dark:text-blue-300')}>
                <Icon name={checked ? 'check' : 'plus'} size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <strong dir="auto" className="block break-words text-sm leading-tight">{row.name}</strong>
                {(doseText || timeText) && <span className="mt-1 block text-xs text-[var(--label-2)]">
                  {doseText && <bdi>{doseText}</bdi>}
                  {doseText && timeText && ' · '}
                  {timeText && <bdi>{timeText}</bdi>}
                </span>}
                {invWarning && <span className={'mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold ' + (invStatus?.isEmpty
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300')}>
                  <Icon name="warning" size={11} className="shrink-0" aria-hidden="true" />
                  <bdi>{invWarning}</bdi>
                </span>}
              </span>
              {(saving || checked || dueNow) && <span role={saving ? 'status' : undefined} className="shrink-0 text-xs font-bold text-blue-700 dark:text-blue-300">
                {saving ? t("Saving…") : checked ? t("Logged") : t("Reminder due")}
              </span>}
            </label>
            {failed && <div role="alert" className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[var(--sep)] px-2.5 py-1">
              <div className="text-xs leading-relaxed text-[var(--label-2)]">
                <strong className="block text-[var(--label)]">{t("Change not saved")}</strong>
                {issueText[saveError.type]}
              </div>
              <button type="button" className={retryClass}
                onClick={() => saveError.type === 'removed' ? reload() : setTaken(row.id, saveError.taken)}>
                {saveError.type === 'removed' ? t("Refresh list") : t("Retry")}
              </button>
            </div>}
          </li>
        )
      })}
    </ul>
  )

  const renderSupplementCards = entries => (
    <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0">
      {entries.map(row => {
        const checked = logged.has(row.id)
        const justLogged = checked && loggedFeedback.isActive(row.id)
        const saving = pendingId === row.id
        const dueNow = !checked && due.has(row.id)
        const failed = saveError?.id === row.id
        const doseText = formatDose(row.dose, isFa)
        const nutrientText = formatDoseNutrients(row, isFa)
        const invStatus = inventoryStatus(row)
        const invWarning = formatInventoryWarning(row, isFa)
        const courseInfo = courseProgress(row, date)
        const timeText = row.time ? (isFa ? toPersianDigits(row.time) : row.time) : ''
        return (
          <li key={row.id} className={'rounded-2xl border transition-all duration-200 ' +
            (justLogged
              ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/25 shadow-xs'
              : checked
                ? 'border-blue-500/40 bg-blue-500/10'
                : dueNow
                  ? 'border-blue-500/35 bg-blue-500/5'
                  : 'border-[var(--sep)] bg-[var(--surface-2)]/80 hover:border-blue-500/30 hover:bg-[var(--surface-2)]')}>
            <label className="relative flex min-h-[58px] cursor-pointer items-center gap-2.5 px-3 py-2.5 text-start has-disabled:cursor-default has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue-500">
              <input type="checkbox" className="sr-only" checked={checked} aria-label={tr('مصرف ' + row.name, 'Intake for ' + row.name)}
                disabled={pendingId !== null || isFuture} onChange={event => setTaken(row.id, event.target.checked)} />
              <span aria-hidden="true" className={'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-all duration-200 ' + (justLogged
                ? 'scale-110 border-emerald-600 bg-emerald-600 text-white shadow-xs'
                : checked
                  ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                  : 'border-blue-500/35 bg-[var(--surface)]')}>
                {checked && <Icon name="check" size={13} />}
              </span>
              <span className="min-w-0 flex-1">
                <strong dir="auto" className={'block break-words text-[13px] font-bold leading-snug ' +
                  (checked ? 'text-blue-900 dark:text-blue-100' : 'text-[var(--label)]')}>
                  {row.name}
                </strong>
                {(saving || doseText || nutrientText || timeText || dueNow) && <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] leading-none">
                  {saving ? <span role="status" className="font-bold text-blue-700 dark:text-blue-300">{t("Saving…")}</span> : <>
                    {doseText && <span className={'inline-flex items-center rounded-md px-1.5 py-0.5 font-semibold ' +
                      (checked
                        ? 'bg-blue-500/15 text-blue-800 dark:text-blue-200'
                        : 'bg-[var(--surface)] text-[var(--label-2)]')}>
                      <bdi>{doseText}</bdi>
                    </span>}
                    {nutrientText && <span className="inline-flex items-center rounded-md bg-blue-500/10 px-1.5 py-0.5 font-semibold text-blue-700 dark:text-blue-300">
                      <bdi>{nutrientText}</bdi>
                    </span>}
                    {timeText && <span className="inline-flex items-center gap-0.5 tabular-nums text-[var(--label-2)]">
                      <Icon name="clock" size={11} className="shrink-0 opacity-75" />
                      <bdi>{timeText}</bdi>
                    </span>}
                    {courseInfo && !courseInfo.finished && <span className="inline-flex items-center rounded-md bg-indigo-500/10 px-1.5 py-0.5 font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                      <bdi>{isFa ? `روز ${toPersianDigits(courseInfo.day)} از ${toPersianDigits(courseInfo.total)}` : `Day ${courseInfo.day}/${courseInfo.total}`}</bdi>
                    </span>}
                    {!doseText && !nutrientText && !timeText && dueNow && <span className="font-bold text-blue-700 dark:text-blue-300">{t("Reminder due")}</span>}
                  </>}
                </span>}
                {invWarning && <span className={'mt-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold leading-tight ' + (invStatus?.isEmpty
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300')}>
                  <Icon name="warning" size={11} className="shrink-0" aria-hidden="true" />
                  <bdi>{invWarning}</bdi>
                </span>}
              </span>
            </label>
            {failed && <div role="alert" className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[var(--sep)] px-3 py-1.5">
              <div className="text-xs leading-relaxed text-[var(--label-2)]">
                <strong className="block text-[var(--label)]">{t("Change not saved")}</strong>
                {issueText[saveError.type]}
              </div>
              <button type="button" className={retryClass}
                onClick={() => saveError.type === 'removed' ? reload() : setTaken(row.id, saveError.taken)}>
                {saveError.type === 'removed' ? t("Refresh list") : t("Retry")}
              </button>
            </div>}
          </li>
        )
      })}
    </ul>
  )

  return (
    <>  
      {renderSupplements?.(supplements.length > 0 ? renderSupplementCards(supplements) : null)}
      <section ref={card} className="card mb-4 overflow-hidden rounded-2xl !p-0 text-start before:hidden" aria-labelledby="daily-medication-title">
        <DailyIntakeCardHeader id="daily-medication-title" title={t("Daily medications")}
          icon="bell" isFa={isFa} done={loggedMedications} total={medications.length}>
          {(access === 'owner' || local) && (!!medications.length || loadError) && <RoutineLink>{t("Manage routine")}</RoutineLink>}
        </DailyIntakeCardHeader>
  
        <div className="space-y-2 px-3.5 pb-3.5 sm:px-4">
          {access === 'ghost' && <p className="m-0 rounded-xl bg-[var(--surface-2)] px-3 py-3 text-xs leading-relaxed text-[var(--label-2)]">
            {t("Return to your own account to view and log medication intake.")}
          </p>}
  
          {loadError && <div role="alert" className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
            <div className="min-w-0">
              <p className="m-0 text-sm font-bold">{t("Could not load medications")}</p>
              <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">{issueText[loadError]}</p>
            </div>
            <button type="button" className={retryClass} onClick={reload}>{t("Retry")}</button>
          </div>}
  
          {access === 'owner' && !data && !loadError && <div role="status" className="space-y-2">
            <span className="sr-only">{t("Loading medications…")}</span>
            {[0, 1].map(row => <div key={row} aria-hidden="true" className="flex min-h-12 items-center gap-2.5 rounded-xl bg-[var(--surface-2)] px-3 motion-safe:animate-pulse">
              <span className="size-6 rounded-lg bg-blue-500/15" />
              <span className="h-2 w-24 rounded bg-blue-500/15" />
            </div>)}
          </div>}
  
          {data && !medications.length && <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl bg-[var(--surface-2)] px-3 py-2.5">
            <div>
              <p className="m-0 text-sm font-bold">{t("Your medication routine is empty")}</p>
              <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">{t("Add a medication to see its doses here.")}</p>
            </div>
            <RoutineLink primary>{t("Add medication")}</RoutineLink>
          </div>}
  
          {isFuture && medications.length > 0 && <p className="m-0 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--label-2)]">
            {t("Select today or an earlier date to log intake.")}
          </p>}
  
          {medications.length > 0 && renderRows(medications)}
        </div>
      </section>
      {access !== 'ghost' && (
        <MedicationDailyInsightsCard medications={medications} date={date} />
      )}
    </>
  )
}

export default function MedicationDailyLog(props) {
  const account = useStore(state => state.user?.id)
  const isGhost = useStore(state => state.isGhost)
  const updateStore = useStore(state => state.update)
  const access = isGhost ? 'ghost' : account ? 'owner' : 'guest'
  return <DailyCard key={access + ':' + account + ':' + props.date} access={access} updateStore={updateStore} {...props} />
}
