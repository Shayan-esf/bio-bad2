import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function ReferralOffersTab({ offers = [], onAddOffer, onToggleOffer }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-sm text-[var(--label)] flex items-center gap-2">
          <Icon name="tag" className="text-amber-500" style={{ fontSize: 16 }} />
          <span>لیست جوایز و آفرهای توکنی فعال در صفحه ریفرال</span>
        </h3>
        <Button variant="primary" onClick={onAddOffer} className="text-xs bg-amber-500 hover:bg-amber-600 border-none">
          <Icon name="plus" style={{ fontSize: 12 }} />
          <span>افزودن پاداش جدید</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {offers.map(offer => (
          <div
            key={offer.id}
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
              offer.active
                ? 'bg-[var(--surface)] border-[var(--separator)]/80 shadow-xs'
                : 'bg-[var(--surface-2)]/50 border-dashed border-[var(--separator)] opacity-60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black text-xs">
                  {toPersianDigits(offer.tokensCost)} توکن
                </span>
                <button
                  type="button"
                  onClick={() => onToggleOffer(offer.id)}
                  className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold cursor-pointer transition-all ${
                    offer.active
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-red-500/15 text-red-600 dark:text-red-400'
                  }`}
                >
                  {offer.active ? 'فعال در کاتالوگ' : 'غیرفعال'}
                </button>
              </div>
              <h4 className="font-extrabold text-[13px] text-[var(--label)]">{offer.titleFa}</h4>
              <div className="text-[11px] text-[var(--label-3)] font-mono mt-0.5">{offer.titleEn}</div>
              <p className="text-xs text-[var(--label-2)] mt-2 leading-relaxed">
                {offer.descriptionFa || 'بدون توضیحات'}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--separator)]/40 flex items-center justify-between text-[11px] text-[var(--label-3)]">
              <span>مدت اعتبار: {toPersianDigits(offer.days)} روز</span>
              <span className="uppercase font-mono font-bold text-sky-500">{offer.tier}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ReferralLogsTab({ recentReferrals = [] }) {
  return (
    <div className="rounded-2xl border border-[var(--separator)]/70 bg-[var(--surface)] overflow-hidden shadow-xs">
      <div className="p-4 border-b border-[var(--separator)]/60 flex items-center justify-between">
        <h3 className="font-extrabold text-sm text-[var(--label)] flex items-center gap-2">
          <Icon name="clipboard" className="text-amber-500" style={{ fontSize: 16 }} />
          <span>لاگ آخرین رویدادهای ثبت‌نام با کد معرف</span>
        </h3>
        <span className="text-[11px] text-[var(--label-3)]">نمایش ۲۰ ردیف اخیر</span>
      </div>

      {recentReferrals.length === 0 ? (
        <div className="p-12 text-center text-[var(--label-3)] text-xs">
          <Icon name="clipboard" style={{ fontSize: 32 }} className="mx-auto mb-2 opacity-40" />
          هنوز هیچ ثبت‌نامی از طریق کد معرف ثبت نشده است.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-[var(--separator)]/40 bg-[var(--surface-2)]/60 text-[var(--label-2)] font-bold">
                <th className="py-3 px-4">تاریخ و زمان</th>
                <th className="py-3 px-4">معرف (دعوت‌کننده)</th>
                <th className="py-3 px-4">کاربر جدید (دعوت‌شده)</th>
                <th className="py-3 px-4">کد معرف استفاده‌شده</th>
                <th className="py-3 px-4 text-center">تخفیف ۲۰٪ اولین خرید</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--separator)]/30 font-medium">
              {recentReferrals.map((log, idx) => (
                <tr key={log.id || idx} className="hover:bg-[var(--surface-2)]/40 transition-colors">
                  <td className="py-3 px-4 text-[var(--label-2)] font-mono text-[11px]">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString('fa-IR') : '—'}
                  </td>
                  <td className="py-3 px-4 font-bold text-[var(--label)]">
                    {log.referrerName || '—'}
                  </td>
                  <td className="py-3 px-4 font-bold text-sky-600 dark:text-sky-400">
                    {log.referredUserName || '—'}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-amber-500">
                    {log.referralCode}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-bold">
                      فعال شد
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
