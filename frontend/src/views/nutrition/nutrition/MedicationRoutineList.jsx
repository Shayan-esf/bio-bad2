import { t } from '@shared/lib/i18n/i18n.js'
import { localTZ } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { formatDose } from '@domains/nutrition/lib/medication/dose.js'
import {
  formatDoseNutrients,
  formatInventorySummary,
  formatInventoryWarning,
  inventoryStatus,
} from '@domains/nutrition/lib/medication/inventory.js'
import { routineActionClass } from './medication-section-helpers.js'

export default function MedicationRoutineList({
  shownItems, form, isFa, busy, canManage, timeLabel, dayText, refillRow, edit, remove,
}) {
  return (
    <ul aria-label={t("Routine items")} className="m-0 list-none divide-y divide-[var(--sep)] overflow-hidden rounded-xl border border-[var(--sep)] p-0">
      {[...shownItems].sort((a, b) => (a.time || '99').localeCompare(b.time || '99')).map(row => {
        const editing = row.id === form.id
        const isSupplement = row.kind === 'supplement'
        const rowDose = formatDose(row.dose, isFa)
        const rowNutrients = formatDoseNutrients(row, isFa)
        const rowInvStatus = inventoryStatus(row)
        const rowInvWarning = formatInventoryWarning(row, isFa)
        const rowInvSummary = formatInventorySummary(row, isFa)
        const editLabel = t("Edit") + ' ' + row.name
        const deleteLabel = t("Delete") + ' ' + row.name
        const noReminderLabel = t("No reminder time")
        return (
          <li key={row.id} className={'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-2.5 py-2 ' +
            (editing ? 'bg-blue-500/10 shadow-[inset_0_0_0_1px] shadow-blue-500/30' : 'bg-[var(--surface-2)]')}>
            <span className="grid size-9 place-items-center rounded-lg bg-blue-500/10">
              <IllustratedIcon name={isSupplement ? 'bolt' : 'pill'} size={24} />
            </span>
            <div className="min-w-0">
              <div className="flex items-start gap-1">
                <strong className="min-w-0 break-words text-sm leading-snug"><bdi>{row.name}</bdi></strong>
                {!row.time && <span title={noReminderLabel} className="mt-0.5 shrink-0 text-[var(--label-2)]">
                  <Icon name="bellOff" size={14} />
                  <span className="sr-only">{noReminderLabel}</span>
                </span>}
              </div>
              <span className="block text-xs leading-snug text-[var(--label-2)]">
                {isSupplement ? t("Supplement") : t("Medication")}
                {rowDose && <>{' · '}<bdi>{rowDose}</bdi></>}
                {rowNutrients && <>{' · '}<bdi>{rowNutrients}</bdi></>}
                {rowInvSummary && !rowInvStatus?.isLow && <>{' · '}<bdi>{rowInvSummary}</bdi></>}
                {editing && <span className="text-blue-700 dark:text-blue-300">{' · '}{t("Editing")}</span>}
              </span>
              {rowInvWarning && <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className={'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold ' + (rowInvStatus?.isEmpty
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300')}>
                  <IllustratedIcon name="warning" size={14} className="shrink-0" />
                  <bdi>{rowInvWarning}</bdi>
                </span>
                <button type="button" disabled={busy} onClick={() => refillRow(row)}
                  className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-700 hover:bg-blue-500/15 dark:text-blue-300">
                  {t("Refill")}
                </button>
              </div>}
            </div>
            <div className="flex items-center">
              <button type="button" className={routineActionClass + ' hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300'}
                aria-label={editLabel} title={editLabel} disabled={busy} onClick={() => edit(row)}>
                <Icon name="pencil" size={18} aria-hidden="true" />
              </button>
              <button type="button" className={routineActionClass + ' hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300'}
                aria-label={deleteLabel} title={deleteLabel} disabled={busy} onClick={() => remove(row)}>
                <Icon name="trash" size={18} aria-hidden="true" />
              </button>
            </div>
            {row.time && <p className="col-span-full m-0 flex items-start gap-1 break-words text-xs leading-relaxed text-[var(--label-2)]">
              <IllustratedIcon name="clock" size={16} className="mt-0.5 shrink-0" />
              <span className="min-w-0">
                <bdi className="font-semibold tabular-nums">{timeLabel(row.time)}</bdi>
                {' · '}{dayText(row)}
                {row.tz !== localTZ() && <> · <bdi>{row.tz}</bdi></>}
                {' · '}{!row.active ? t("Reminder paused") : canManage
                  ? (row.push ? t("Push on") : t("Push off"))
                  : t("In-app reminder")}
              </span>
            </p>}
          </li>
        )
      })}
    </ul>
  )
}
