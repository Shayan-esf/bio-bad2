import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

function formatCompactDuration(raw, isFa) {
  if (!raw) return '—'
  const str = String(raw).trim()
  if (!isFa) return str
  // Shorten verbose Persian duration strings like "1 ساعت و 0 دقیقه" -> "۱ ساعت" or "1 ساعت و 25 دقیقه" -> "۱ س ۲۵ د"
  const compact = str
    .replace(/\s*و\s*[0۰]\s*دقیقه/g, '')
    .replace(/\s*ساعت\s*و\s*(\d+|[۰-۹]+)\s*دقیقه/g, ' س $1 د')
  return toPersianDigits(compact)
}

export default function DoneWorkoutSummary({ isFa, doneVol, doneSetsCount, doneDuration, unit }) {
  return (
    <div className="relative z-10 mb-5 grid grid-cols-3 gap-1.5 rounded-xl border border-black/5 bg-[var(--surface-2)]/95 p-2 backdrop-blur-xs dark:border-white/5">
      <div className="flex min-w-0 flex-col items-center justify-center p-1 text-center">
        <span className="mb-0.5 text-[10.5px] font-medium text-[var(--label-3)]">{isFa ? 'حجم کل' : t('Volume')}</span>
        <span className="whitespace-nowrap text-xs font-black tabular-nums text-[var(--label)] sm:text-[13.5px]">
          {isFa ? `${toPersianDigits(fmtNum(Math.round(doneVol)))} ${unit || 'kg'}` : `${fmtNum(Math.round(doneVol))} ${unit || 'kg'}`}
        </span>
      </div>
      <div className="flex min-w-0 flex-col items-center justify-center border-x border-black/5 p-1 text-center dark:border-white/5">
        <span className="mb-0.5 text-[10.5px] font-medium text-[var(--label-3)]">{isFa ? 'ست‌های ثبت شده' : t('Sets done')}</span>
        <span className="whitespace-nowrap text-xs font-black tabular-nums text-[var(--label)] sm:text-[13.5px]">
          {isFa ? `${toPersianDigits(doneSetsCount)} ست` : `${doneSetsCount} sets`}
        </span>
      </div>
      <div className="flex min-w-0 flex-col items-center justify-center p-1 text-center">
        <span className="mb-0.5 text-[10.5px] font-medium text-[var(--label-3)]">{isFa ? 'مدت زمان' : t('Duration')}</span>
        <span className="whitespace-nowrap text-xs font-black tabular-nums text-[var(--label)] sm:text-[13.5px]">
          {formatCompactDuration(doneDuration, isFa)}
        </span>
      </div>
    </div>
  )
}
