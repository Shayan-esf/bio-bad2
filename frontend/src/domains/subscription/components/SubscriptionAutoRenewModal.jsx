import Icon from '@shared/ui/Icon.jsx'

export default function SubscriptionAutoRenewModal({ open, isFa, onCancel, onConfirm }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      onClick={onCancel}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auto-renew-title"
        onClick={e => e.stopPropagation()}
        className="w-full max-w-[360px] rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-5 text-center shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
      >
        <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
          <Icon name="warning" className="text-[22px]" />
        </span>

        <h3 id="auto-renew-title" className="mb-2 text-[15px] font-extrabold text-[var(--label)]">
          {isFa ? 'غیرفعال‌سازی تمدید خودکار؟' : 'Disable auto-renew?'}
        </h3>

        <p className="mb-4 text-[11.5px] leading-6 text-[var(--label-2)]">
          {isFa
            ? 'با خاموش کردن این گزینه، پیش از پایان دوره پیامکی ارسال نمی‌شود و پس از پایان دوره، حساب شما به پلن پایه منتقل می‌شود.'
            : 'No reminder is sent before the period ends, and the account returns to Basic afterwards.'}
        </p>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] font-bold text-[var(--label)] transition-transform active:scale-[0.98]"
          >
            {isFa ? 'فعال بماند' : 'Keep active'}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="h-11 flex-1 rounded-xl bg-rose-600 text-[13px] font-extrabold text-white transition-transform active:scale-[0.98]"
          >
            {isFa ? 'خاموش کردن' : 'Turn off'}
          </button>
        </div>
      </div>
    </div>
  )
}
