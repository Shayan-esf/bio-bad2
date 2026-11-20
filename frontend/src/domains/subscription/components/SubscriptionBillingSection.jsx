import Icon from '@shared/ui/Icon.jsx'
import { Section, Switch } from '@shared/ui/controls.jsx'

// Two payment routes, side by side, then the reminder switch: the section reads as one
// card with a single hairline between the actions and the setting, instead of a stack of
// rows that each carried both a value label and a chevron.
const TILE =
  'flex flex-col items-start gap-2 rounded-2xl border border-black/[0.04] bg-[var(--surface-2)] p-3 text-start ' +
  'transition-transform duration-150 active:scale-[0.98] focus-visible:outline-none ' +
  'focus-visible:ring-2 focus-visible:ring-sky-500/40 dark:border-white/[0.06]'

const BADGE = 'grid h-9 w-9 flex-none place-items-center rounded-xl'

export default function SubscriptionBillingSection({
  isFa,
  pendingReceipt = false,
  reminderOn = false,
  onOpenReceipt,
  onOpenGiftCard,
  onToggleReminder,
}) {
  const chevron = isFa ? 'chevronLeft' : 'chevronRight'

  return (
    <Section title={isFa ? 'تمدید و تنظیمات پرداخت' : 'Billing & Payment'}>
      <p className="flex items-start gap-2 border-b border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-2.5 text-[11px] leading-5 text-[var(--label-2)]">
        <Icon name="info" className="mt-[2px] flex-none text-[13px] text-[var(--label-3)]" />
        <span>
          {isFa
            ? 'درگاه پرداخت آنلاین موقتاً غیرفعال است. فعال‌سازی اشتراک با فیش واریزی یا کد گیفت کارت انجام می‌شود.'
            : 'Online payment is paused. Activate with a bank receipt or a gift card code.'}
        </span>
      </p>

      <div className="grid grid-cols-2 gap-2 p-2.5">
        <button type="button" onClick={onOpenReceipt} className={TILE}>
          <span className="flex w-full items-center justify-between">
            <span className={`${BADGE} bg-sky-500/10 text-sky-600 dark:text-sky-400`}>
              <Icon name="camera" className="text-[17px]" />
            </span>
            <Icon name={chevron} className="text-[12px] text-[var(--label-3)]" />
          </span>
          <span className="block text-[12.5px] font-extrabold leading-5 tracking-[-0.01em] text-[var(--label)]">
            {isFa ? 'ارسال فیش واریزی' : 'Bank receipt'}
          </span>
          <span
            className={
              'block text-[10.5px] leading-4 ' +
              (pendingReceipt
                ? 'font-bold text-amber-600 dark:text-amber-400'
                : 'text-[var(--label-2)]')
            }
          >
            {pendingReceipt
              ? (isFa ? 'در انتظار تایید ادمین' : 'Awaiting approval')
              : (isFa ? 'کارت‌به‌کارت · تایید ادمین' : 'Card transfer · manual')}
          </span>
        </button>

        <button type="button" onClick={onOpenGiftCard} className={TILE}>
          <span className="flex w-full items-center justify-between">
            <span className={`${BADGE} bg-violet-500/10 text-violet-600 dark:text-violet-400`}>
              <Icon name="gift" className="text-[17px]" />
            </span>
            <Icon name={chevron} className="text-[12px] text-[var(--label-3)]" />
          </span>
          <span className="block text-[12.5px] font-extrabold leading-5 tracking-[-0.01em] text-[var(--label)]">
            {isFa ? 'کد گیفت کارت' : 'Gift card'}
          </span>
          <span className="block text-[10.5px] leading-4 text-[var(--label-2)]">
            {isFa ? 'فعال‌سازی آنی اشتراک' : 'Instant activation'}
          </span>
        </button>
      </div>

      <div className="flex items-center gap-3 border-t border-[var(--sep)] px-4 py-3">
        <span className={`${BADGE} bg-[var(--surface-2)] text-[var(--label-2)]`}>
          <Icon name="bell" className="text-[16px]" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] font-bold leading-5 text-[var(--label)]">
            {isFa ? 'یادآوری تمدید خودکار' : 'Auto-renew reminder'}
          </span>
          <span className="block text-[10.5px] leading-4 text-[var(--label-2)]">
            {isFa ? 'پیامک پیش از پایان دوره' : 'SMS before the period ends'}
          </span>
        </span>

        <Switch
          checked={!!reminderOn}
          onChange={onToggleReminder}
          aria-label={isFa ? 'یادآوری تمدید خودکار' : 'Auto-renew reminder'}
        />
      </div>
    </Section>
  )
}
