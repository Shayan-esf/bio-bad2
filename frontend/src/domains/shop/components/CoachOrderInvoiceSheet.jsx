import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '../lib/format.js'
import { orderStatusMeta, paymentMeta } from '../lib/order-status.js'

export default function CoachOrderInvoiceSheet({ order, senderSettings = {}, onClose }) {
  if (!order) return null

  const items = Array.isArray(order.items) ? order.items : []
  const sellerName = senderSettings.senderName || order.seller?.name || 'فروشگاه مربی'
  const senderPhone = senderSettings.senderPhone || '—'
  const senderAddress = senderSettings.senderAddress || '—'
  const senderPostalCode = senderSettings.senderPostalCode || '—'

  const shipping = order.shipping || {}
  const statusMeta = orderStatusMeta(order.status)
  const payMeta = paymentMeta(order.payment?.status)

  const handlePrint = () => {
    try {
      window.print()
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4 backdrop-blur-xs" dir="rtl">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl text-start">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5 no-print">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Icon name="document" size={16} />
            </span>
            <div className="text-[13.5px] font-black text-[var(--label)]">فاکتور و برچسب پستی</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white shadow-xs transition hover:bg-emerald-700 active:scale-98"
            >
              <Icon name="printer" size={13} />
              چاپ فاکتور و برچسب
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-[var(--label-3)] hover:bg-[var(--surface-2)]"
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Body */}
        <div className="overflow-y-auto p-5 space-y-5 print:p-0 print:overflow-visible">
          {/* 1. Official Invoice Section */}
          <div className="rounded-2xl border border-[var(--border)] p-4 space-y-4 bg-[var(--surface)]">
            <div className="flex items-start justify-between border-b border-[var(--border)] pb-3">
              <div>
                <h2 className="text-[14px] font-black text-[var(--label)]">فاکتور فروش کالا</h2>
                <span className="text-[10px] font-medium text-[var(--label-3)]">فروشگاه ورزشی و مکمل</span>
              </div>
              <div className="text-end text-[10px] space-y-0.5 text-[var(--label-2)]">
                <div>شماره سفارش: <span className="font-black text-[var(--label)]" dir="ltr">#{order.number}</span></div>
                <div>تاریخ ثبت: <span className="font-bold">{formatJalaliNumeric(order.createdAt)}</span></div>
              </div>
            </div>

            {/* Buyer & Seller Summary */}
            <div className="grid grid-cols-2 gap-3 text-[10.5px]">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/30 p-2.5 space-y-1">
                <span className="font-black text-[var(--label)]">مشخصات فروشنده:</span>
                <div>نام: <span className="font-bold text-[var(--label-2)]">{sellerName}</span></div>
                <div>شماره تماس: <span className="font-bold text-[var(--label-2)]" dir="ltr">{senderPhone}</span></div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/30 p-2.5 space-y-1">
                <span className="font-black text-[var(--label)]">مشخصات خریدار:</span>
                <div>نام: <span className="font-bold text-[var(--label-2)]">{shipping.fullName || '—'}</span></div>
                <div>شماره تماس: <span className="font-bold text-[var(--label-2)]" dir="ltr">{shipping.phone || '—'}</span></div>
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-[10.5px]">
                <thead className="bg-[var(--surface-2)] text-[var(--label-3)] font-black">
                  <tr>
                    <th className="p-2 text-center w-8">#</th>
                    <th className="p-2 text-start">شرح کالا</th>
                    <th className="p-2 text-center w-12">تعداد</th>
                    <th className="p-2 text-end">قیمت واحد</th>
                    <th className="p-2 text-end">جمع کل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="p-2 text-center text-[var(--label-3)] font-bold">{toPersianDigits(idx + 1)}</td>
                      <td className="p-2 font-bold text-[var(--label)]">{it.title}</td>
                      <td className="p-2 text-center font-bold text-[var(--label)]">{toPersianDigits(it.qty)}</td>
                      <td className="p-2 text-end font-bold text-[var(--label-2)]">{fmtToman(it.price)}</td>
                      <td className="p-2 text-end font-black text-emerald-600 dark:text-emerald-400">
                        {fmtToman((Number(it.price) || 0) * (Number(it.qty) || 1))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Totals */}
            <div className="flex justify-end pt-1">
              <div className="w-64 space-y-1 text-[11px] rounded-xl bg-[var(--surface-2)]/40 p-2.5">
                <div className="flex justify-between text-[var(--label-2)]">
                  <span>جمع اقلام:</span>
                  <span className="font-bold">{fmtToman(order.itemsTotal || order.total)}</span>
                </div>
                {order.shippingCost > 0 && (
                  <div className="flex justify-between text-[var(--label-2)]">
                    <span>هزینه ارسال:</span>
                    <span className="font-bold">{fmtToman(order.shippingCost)}</span>
                  </div>
                )}
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-600 dark:text-rose-400 font-bold">
                    <span>تخفیف کوپن:</span>
                    <span>-{fmtToman(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--border)] pt-1 text-[12px] font-black text-[var(--label)]">
                  <span>مبلغ قابل پرداخت:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Iran Post Shipping Waybill Label */}
          <div className="rounded-2xl border-2 border-dashed border-[var(--border)] p-4 space-y-3 bg-[var(--surface-2)]/20">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
              <div className="flex items-center gap-1.5">
                <Icon name="package" size={15} className="text-emerald-600" />
                <span className="text-[12px] font-black text-[var(--label)]">برچسب پستی مرسوله (روی بسته)</span>
              </div>
              <div className="text-[10px] font-black text-[var(--label-2)]" dir="ltr">
                سفارش: #{order.number}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10.5px]">
              {/* Sender Box */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 space-y-1">
                <span className="font-black text-emerald-600 dark:text-emerald-400">فرستنده:</span>
                <div>نام: <span className="font-bold text-[var(--label)]">{sellerName}</span></div>
                <div>تلفن: <span className="font-bold text-[var(--label)]" dir="ltr">{senderPhone}</span></div>
                <div>نشانی: <span className="font-medium text-[var(--label-2)]">{senderAddress}</span></div>
                <div>کد پستی: <span className="font-black text-[var(--label)]" dir="ltr">{senderPostalCode}</span></div>
              </div>

              {/* Recipient Box */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 space-y-1">
                <span className="font-black text-sky-600 dark:text-sky-400">گیرنده:</span>
                <div>نام: <span className="font-bold text-[var(--label)]">{shipping.fullName || '—'}</span></div>
                <div>تلفن: <span className="font-bold text-[var(--label)]" dir="ltr">{shipping.phone || '—'}</span></div>
                <div>
                  نشانی: <span className="font-medium text-[var(--label-2)]">
                    {[shipping.province, shipping.city, shipping.address].filter(Boolean).join('، ') || 'تحویل حضوری در باشگاه'}
                  </span>
                </div>
                <div>کد پستی: <span className="font-black text-[var(--label)]" dir="ltr">{shipping.postalCode || '—'}</span></div>
              </div>
            </div>

            {order.trackingCode && (
              <div className="flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-3 py-1.5 text-[10px]">
                <span className="font-bold text-indigo-700 dark:text-indigo-300">کد رهگیری پستی:</span>
                <span className="font-black text-[var(--label)]" dir="ltr">{order.trackingCode}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
