import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

const TONE = {
  pro: 'border-purple-500/30 bg-purple-500/12 text-purple-600 dark:text-purple-400',
  warn: 'border-amber-500/30 bg-amber-500/12 text-amber-600 dark:text-amber-400',
  muted: 'border-slate-400/30 bg-slate-500/10 text-slate-500 dark:text-slate-400',
  neutral: 'border-[var(--sep)] bg-[var(--surface-3)] text-[var(--label-2)]',
}

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2 text-center">
      <div className="text-[13px] font-black tabular-nums text-[var(--label)]">{value}</div>
      <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">{label}</div>
      {hint && <div className="text-[9px] font-bold text-[var(--label-3)]">{hint}</div>}
    </div>
  )
}

/**
 * Every grant, renewal, purchase, revoke and expiry on one timeline, newest first. Rows come from
 * buildSubscriptionHistory, which merges the API's `events` log with the invoices older records
 * already carried.
 */
export default function CoachSubscriptionHistoryPanel({ history = [], summary }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="پرداخت / فاکتور" value={summary?.purchasesText ?? '۰'} />
        <Stat label="مجموع پرداختی" value={summary?.totalPaidText ?? '۰'} hint="تومان" />
        <Stat label="روزهای اعطاشده" value={summary?.totalDaysText ?? '۰'} hint="روز" />
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--sep)] px-4 py-10 text-center">
          <Icon name="history" size={22} className="mx-auto text-[var(--label-3)]" />
          <div className="mt-2 text-[12px] font-black text-[var(--label-2)]">تاریخچه‌ای ثبت نشده است</div>
          <p className="mx-auto mt-1 max-w-[260px] text-[10.5px] font-bold leading-6 text-[var(--label-3)]">
            از این پس هر اعطا، تمدید، خرید یا لغو اشتراک این مربی با تاریخ و جزئیات همین‌جا ثبت می‌شود.
          </p>
        </div>
      ) : (
        <ol className="flex flex-col">
          {history.map((row, index) => (
            <li key={row.id || index} className="flex gap-3">
              <div className="relative flex w-7 shrink-0 justify-center">
                {index < history.length - 1 && (
                  <span className="absolute bottom-0 top-7 w-px bg-[var(--sep)]" aria-hidden="true" />
                )}
                <span className={`z-10 grid h-7 w-7 place-items-center rounded-full border ${TONE[row.tone] || TONE.neutral}`}>
                  <Icon name={row.icon || 'history'} size={12} />
                </span>
              </div>

              <div className="mb-2.5 min-w-0 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="text-[11.5px] font-black text-[var(--label)]">{row.title}</span>
                  {row.amountText && (
                    <span className="text-[10.5px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                      {row.amountText}
                    </span>
                  )}
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] font-bold text-[var(--label-3)]">
                  {row.dateText && <span className="tabular-nums">{row.dateText}</span>}
                  {row.detailText && <span>{row.detailText}</span>}
                  {row.expiresText && <span className="tabular-nums">{row.expiresText}</span>}
                </div>

                {(row.actorText || row.refId) && (
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 text-[9.5px] font-bold text-[var(--label-3)]">
                    {row.actorText && <span>{row.actorText}</span>}
                    {row.refId && <span dir="ltr" className="rounded bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[9px]">{row.refId}</span>}
                  </div>
                )}

                {row.note && (
                  <div className="mt-1 line-clamp-2 text-[9.5px] font-bold leading-5 text-[var(--label-3)]">{row.note}</div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
