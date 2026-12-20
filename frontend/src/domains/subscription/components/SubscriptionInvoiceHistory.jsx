import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { Section } from '@shared/ui/controls.jsx'
import { formatToman } from '../lib/subscription.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SubscriptionInvoicesEmptyState from './SubscriptionInvoicesEmptyState.jsx'

// One row per invoice: what it was for on the start, the amount and its state on the end.
// The state lives in a small capsule instead of a sentence after the title, so a long
// title never pushes the amount out of the row.
const STATUS = {
  paid: {
    fa: 'پرداخت‌شده',
    en: 'Paid',
    icon: 'checkCircle',
    iconClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    pillClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  pending: {
    fa: 'در انتظار تایید',
    en: 'Pending',
    icon: 'hourglass',
    iconClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    pillClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  rejected: {
    fa: 'رد شده',
    en: 'Rejected',
    icon: 'xCircle',
    iconClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    pillClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
  unknown: {
    fa: 'ثبت شده',
    en: 'Recorded',
    icon: 'note',
    iconClass: 'bg-[var(--surface-2)] text-[var(--label-2)]',
    pillClass: 'bg-[var(--surface-2)] text-[var(--label-2)]',
  },
}

export default function SubscriptionInvoiceHistory({ isFa, invoices = [] }) {
  return (
    <Section title={t("Payment History")}>
      {invoices.length === 0 ? (
        <SubscriptionInvoicesEmptyState isFa={isFa} />
      ) : (
        <ul className="divide-y divide-[var(--sep)]">
          {invoices.map(inv => {
            const status = inv.status == null ? STATUS.paid : (STATUS[inv.status] || STATUS.unknown)
            const refId = inv.refId || inv.code

            return (
              <li key={inv.id || refId || inv.title} className="flex items-center gap-3 px-4 py-3">
                <span className={`grid h-9 w-9 flex-none place-items-center rounded-xl ${status.iconClass}`}>
                  <Icon name={status.icon} className="text-[16px]" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-bold leading-5 text-[var(--label)]">
                    {inv.title}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] leading-4 text-[var(--label-3)]">
                    <span className="flex-none whitespace-nowrap">{inv.date}</span>
                    {refId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="min-w-0 truncate">
                          {t("Ref")} {toPersianDigits(refId)}
                        </span>
                      </>
                    )}
                  </span>
                </span>

                <span className="flex flex-none flex-col items-end gap-1">
                  <span className="text-[12.5px] font-extrabold tabular-nums text-[var(--label)]">
                    {formatToman(inv.amount, isFa)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-[2px] text-[9.5px] font-bold leading-4 ${status.pillClass}`}
                  >
                    {isFa ? status.fa : status.en}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Section>
  )
}
