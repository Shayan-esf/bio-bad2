import { t } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

// History holds history only: no upload button, no code button. Both live in the billing
// section above, and repeating them here made the empty state look like a second menu.
export default function SubscriptionInvoicesEmptyState({ isFa = true }) {
  return (
    <div className="flex flex-col items-center px-6 py-8 text-center">
      <span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
        <IllustratedIcon name="billingReceipt" size={29} />
      </span>

      <p className="text-[13px] font-bold text-[var(--label)]">
        {t("No invoices yet")}
      </p>

      <p className="mt-1.5 max-w-[300px] text-[11.5px] leading-5 text-[var(--label-2)]">
        {isFa
          ? 'پس از تایید فیش واریزی یا فعال‌سازی با کد گیفت کارت، صورت‌حساب‌ها اینجا نمایش داده می‌شوند.'
          : 'Invoices appear here once a bank receipt is approved or a gift card code is redeemed.'}
      </p>
    </div>
  )
}
