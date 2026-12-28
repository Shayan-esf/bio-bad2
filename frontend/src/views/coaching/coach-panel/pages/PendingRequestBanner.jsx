import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function PendingRequestBanner({ request, onCancel, formatToman }) {
  const [showSlip, setShowSlip] = useState(false)
  const isPending = request?.status === 'pending'
  const isRejected = request?.status === 'rejected'

  if (!request || (!isPending && !isRejected)) return null

  if (isRejected) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-700 dark:text-rose-300">
        <div className="flex items-center gap-2">
          <Icon name="alertCircle" size={18} className="shrink-0" />
          <span className="text-[13px] font-black">درخواست ارتقا شما تایید نشد</span>
        </div>
        <p className="text-[11.5px] font-bold">
          دلیل رد: {request.rejectReason || 'عدم تطابق فیش واریزی یا مبلغ'}
        </p>
        <span className="text-[10px] text-[var(--label-3)]">
          شماره پیگیری قبلی: {request.refNumber || '–'} · می‌توانید مجدداً از بخش پلن PRO فیش صحیح را ارسال نمایید.
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-[var(--label)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
            <Icon name="clock" size={16} />
          </span>
          <div>
            <span className="text-[13px] font-black text-amber-800 dark:text-amber-200">
              درخواست اشتراک PRO در صف بررسی ادمین است
            </span>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--label-2)]">
              <span>دوره: {request.cycle === 'halfYear' ? '۶ ماهه' : '۱ ماهه'}</span>
              <span>·</span>
              <span>مبلغ: {formatToman(request.amount)}</span>
              <span>·</span>
              <span>کد پیگیری: <strong dir="ltr" className="font-mono">{request.refNumber}</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {request.receiptImage && (
            <button
              type="button"
              onClick={() => setShowSlip(v => !v)}
              className="rounded-lg border border-amber-500/40 bg-[var(--surface)] px-2.5 py-1 text-[11px] font-black text-[var(--label)] hover:bg-[var(--surface-2)] transition-colors"
            >
              {showSlip ? 'بستن تصویر فیش' : 'مشاهده فیش'}
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-rose-500/30 bg-[var(--surface)] px-2.5 py-1 text-[11px] font-black text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 transition-colors"
          >
            لغو درخواست
          </button>
        </div>
      </div>

      {showSlip && request.receiptImage && (
        <div className="mt-1 max-w-sm overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
          <img src={request.receiptImage} alt="فیش واریزی" className="max-h-56 w-full rounded-lg object-contain" />
        </div>
      )}
    </div>
  )
}
