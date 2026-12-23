import { formatClock, protocolById } from '@domains/nutrition/lib/fasting/fasting.js'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export default function FastingUpcomingList({
  upcoming,
  now,
  today,
  isFa,
  dateFmt,
  clockFmt,
  editing,
  deleteDay,
  setDeleteDay,
  onStart,
  onEdit,
  onConfirmDelete,
}) {
  if (!upcoming.length) return null
  return (
    <ul className="my-3.5 grid list-none gap-2.5 p-0">
      {upcoming.map(session => {
        const canEdit = session.status === 'pending' && session.start > now
        const sessionProto = protocolById(session.protocol)
        const endMs = session.start + sessionProto.fastHours * 3600000
        const isConfirmingDelete = deleteDay === session.day && canEdit
        const isBeingEdited = editing === session.day

        return (
          <li
            key={session.day}
            className={`rounded-2xl border p-3 text-xs transition-colors ${
              isBeingEdited
                ? 'border-blue-500/50 bg-blue-500/10'
                : 'border-black/5 bg-[var(--surface-2)] dark:border-white/8'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <strong className="text-xs font-black text-[var(--label)]">
                    {dateFmt.format(session.start)} · <bdi dir="ltr">{clockFmt.format(session.start)}</bdi>
                  </strong>
                  <span className="rounded-full bg-blue-500/12 px-2 py-0.5 text-[10px] font-black text-blue-700 dark:text-blue-300">
                    {isFa ? sessionProto.labelFa : session.protocol.replace('_', ':')}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-[var(--label-2)]">
                  <Icon name="timer" size={12} className="shrink-0 text-blue-500" />
                  <span>
                    {t("Ends:")}{' '}
                    <strong className="font-bold text-[var(--label)]">
                      {formatClock(endMs, { isFa, nowMs: session.start }).text}
                    </strong>
                  </span>
                </div>
              </div>
              {session.day === today && session.status === 'pending' && onStart && (
                <button
                  type="button"
                  className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-3 text-[11px] font-black text-white transition-colors hover:bg-blue-600 active:scale-[0.98]"
                  onClick={() => onStart(session.protocol)}
                >
                  <Icon name="play" size={11} />
                  <span>{t("Start this fast")}</span>
                </button>
              )}
            </div>

            {canEdit && !isConfirmingDelete && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-black/5 pt-2.5 dark:border-white/8">
                <button
                  type="button"
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-500/10 px-2.5 text-[11px] font-bold text-blue-700 transition-colors hover:bg-blue-500/18 dark:text-blue-300"
                  onClick={() => onEdit(session)}
                >
                  <Icon name="pencil" size={12} />
                  {t("Edit")}
                </button>
                <button
                  type="button"
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-black/[0.04] px-2.5 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:bg-white/[0.06] dark:hover:text-rose-400"
                  onClick={() => setDeleteDay(session.day)}
                >
                  <Icon name="trash" size={12} />
                  {t("Cancel plan")}
                </button>
              </div>
            )}

            {isConfirmingDelete && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-2.5">
                <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  {t("Remove this planned fast?")}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    className="min-h-9 cursor-pointer rounded-lg bg-rose-600 px-3 text-[11px] font-black text-white transition-colors hover:bg-rose-500"
                    onClick={() => onConfirmDelete(session.day)}
                  >
                    {t("Confirm")}
                  </button>
                  <button
                    type="button"
                    className="min-h-9 cursor-pointer rounded-lg bg-[var(--surface-1)] px-3 text-[11px] font-bold text-[var(--label-2)]"
                    onClick={() => setDeleteDay(null)}
                  >
                    {t("Back")}
                  </button>
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
