import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const PRESETS = [
  { days: 30, label: 'یک‌ماهه', hint: '۳۰ روز' },
  { days: 90, label: 'سه‌ماهه', hint: '۹۰ روز' },
  { days: 180, label: 'شش‌ماهه', hint: '۱۸۰ روز' },
  { days: 365, label: 'یک‌ساله', hint: '۳۶۵ روز' },
]

/** Grant / extend / revoke. The API stacks new days on the current expiry, so this panel says so. */
export default function CoachSubscriptionManagePanel({ meta, busy = false, onGrant, onRevoke }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-3">
        <div className="flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
          <Icon name="sparkles" size={13} className="text-purple-500" />
          {meta.isPro ? 'تمدید اشتراک PRO' : 'اعطای اشتراک PRO'}
        </div>
        <p className="mt-1 text-[10.5px] font-bold leading-6 text-[var(--label-2)]">
          {meta.isPro
            ? `روزهای جدید روی اعتبار فعلی (تا ${meta.expiresAtJalali || '–'}) اضافه می‌شود؛ چیزی از باقی‌مانده کم نمی‌شود.`
            : 'با اعطای PRO، سهمیه ماهانه و تخفیف ارسال برنامه برای این مربی فعال می‌شود.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {PRESETS.map(option => (
          <button
            key={option.days}
            type="button"
            disabled={busy}
            onClick={() => onGrant(option.days)}
            className="flex flex-col items-center gap-0.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-2 py-3 text-[var(--label)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name={meta.isPro ? 'arrowPath' : 'sparkles'} size={15} className="text-purple-600 dark:text-purple-400" />
            <span className="mt-1 text-[11.5px] font-black">{option.label}</span>
            <span className="text-[9.5px] font-bold text-[var(--label-3)]">{option.hint}</span>
          </button>
        ))}
      </div>

      {busy && (
        <div className="text-center text-[10.5px] font-bold text-[var(--label-3)]">در حال ثبت تغییر اشتراک…</div>
      )}

      {meta.isPro && (
        <div className="mt-1 border-t border-[var(--sep)] pt-3">
          <button
            type="button"
            disabled={busy}
            onClick={onRevoke}
            className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            لغو اشتراک PRO و بازگشت به «پرداخت به ازای ارسال»
          </button>
          <p className="mt-1.5 text-center text-[9.5px] font-bold text-[var(--label-3)]">
            لغو فوری است؛ {toPersianDigits(meta.daysRemaining)} روز باقی‌مانده در تاریخچه ثبت می‌شود.
          </p>
        </div>
      )}
    </div>
  )
}
