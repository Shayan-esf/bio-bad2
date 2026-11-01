import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

export default function DoneWorkoutSummary({ isFa, doneVol, doneSetsCount, doneDuration, unit }) {
  return (
    <div className="mb-4 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[var(--surface-2)]/70 border border-black/5 dark:border-white/5">
      <div className="flex flex-col items-center justify-center text-center p-1">
        <span className="text-[10.5px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'حجم کل' : t('Volume')}</span>
        <span className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
          {isFa ? `${toPersianDigits(fmtNum(Math.round(doneVol)))} ${unit || 'kg'}` : `${fmtNum(Math.round(doneVol))} ${unit || 'kg'}`}
        </span>
      </div>
      <div className="flex flex-col items-center justify-center text-center p-1 border-x border-black/5 dark:border-white/5">
        <span className="text-[10.5px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'ست‌های ثبت شده' : t('Sets done')}</span>
        <span className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
          {isFa ? `${toPersianDigits(doneSetsCount)} ست` : `${doneSetsCount} sets`}
        </span>
      </div>
      <div className="flex flex-col items-center justify-center text-center p-1">
        <span className="text-[10.5px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'مدت زمان' : t('Duration')}</span>
        <span className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
          {doneDuration ? (isFa ? toPersianDigits(doneDuration) : doneDuration) : '—'}
        </span>
      </div>
    </div>
  )
}
