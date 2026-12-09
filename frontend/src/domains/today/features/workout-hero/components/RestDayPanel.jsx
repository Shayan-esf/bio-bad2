import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { getRestReasonMeta, openRestReasonSheet } from './RestReasonSheet.jsx'

export default function RestDayPanel({ isFa, iso, isSelectedToday = true, reasonTag = null }) {
  const reason = getRestReasonMeta(reasonTag)

  if (reason) {
    return (
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] px-3.5 py-2.5 dark:border-amber-400/20 dark:bg-amber-400/[0.08]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-500/18 text-amber-700 dark:text-amber-300">
            <Icon name={reason.icon} style={{ fontSize: 15 }} />
          </span>
          <div className="min-w-0">
            <p className="m-0 truncate text-xs font-extrabold text-[var(--label)]">
              {isFa ? `دلیل استراحت: ${reason.fa}` : `Rest reason: ${reason.en}`}
            </p>
            <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--label-2)]">
              {isFa
                ? 'استریک و یادآور تمرین این روز را نادیده می‌گیرند.'
                : 'Your streak and reminder leave this day alone.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => iso && openRestReasonSheet(iso)}
          className="shrink-0 cursor-pointer rounded-full border-0 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-800 transition-colors hover:bg-amber-500/25 dark:text-amber-200"
        >
          {isFa ? 'تغییر' : 'Change'}
        </button>
      </div>
    )
  }

  return (
    <p className="m-0 mb-4 text-xs leading-relaxed text-[var(--label-2)]">
      {isSelectedToday
        ? (isFa
            ? 'زمان ریکاوری عضلات؛ اگر دلیل خاصی برای استراحت داری ثبتش کن تا استریکت حفظ شود.'
            : t('Time for rest and muscle recovery. You can log a reason so your streak stays protected.'))
        : (isFa
            ? 'برای این روز تمرینی ثبت نشده؛ می‌توانی دلیل استراحت را انتخاب کنی یا تمرین اضافه کنی.'
            : 'No workout scheduled. Pick a rest reason or assign a routine for this day.')}
    </p>
  )
}
