import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '../lib/format.js'
import { orderStatusMeta, paymentMeta } from '../lib/order-status.js'

export default function InvoiceSheet({ order, onClose }) {
  if (!order) return null

  const items = Array.isArray(order.items) ? order.items : []
  const sellerName = order.seller?.name || (order.seller?.type === 'platform' ? 'فروشگاه مرکزی بیوپاد' : 'مربی')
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
              <IllustratedIcon name="billingReceipt" size={24} />
            </span>
            <div className="text-[13.5px] font-black text-[var(--label)]">فاکتور رسمی سفارش</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white shadow-xs transition hover:bg-emerald-700 active:scale-98"
            >
              <Icon name="printer" size={13} />
              <span>چاپ فاکتور</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
            >
              <Icon name="xmark" size={15} />
            </button>
          </div>
        </div>

        {/* Invoice Printable Sheet Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 print:p-0">
          {/* Header Card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div>
                <h1 className="text-[15px] font-black text-[var(--label)]">فاکتور فروش کالا و خدمات</h1>
                <div className="text-[10px] text-[var(--label-3)]">سامانه فروش آنلاین ورزشی و سلامت بیوپاد</div>
              </div>
              <div className="text-end text-[11px] space-y-0.5 font-bold">
                <div className="text-[var(--label)]">
                  شماره سفارش: <span className="font-mono" dir="ltr">#{order.number}</span>
                </div>
                <div className="text-[var(--label-3)]">
                  تاریخ: {formatJalaliNumeric(order.createdAt)}
                </div>
              </div>
            </div>

            {/* Seller & Customer columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-[11px]">
              <div className="space-y-1">
                <div className="text-[9.5px] font-bold text-[var(--label-3)]">مشخصات فروشنده</div>
                <div className="font-black text-[var(--label)]">{sellerName}</div>
                <div className="text-[var(--label-2)]">تامین‌کننده مجاز در پلتفرم بیوپاد</div>
              </div>

              <div className="space-y-1">
                <div className="text-[9.5px] font-bold text-[var(--label-3)]">مشخصات خریدار و تحویل‌گیرنده</div>
                <div className="font-black text-[var(--label)]">{order.shipping?.fullName || 'کاربر گرامی'}</div>
                <div className="text-[var(--label-2)]">شماره تماس: <span dir="ltr">{order.shipping?.phone}</span></div>
                <div className="text-[var(--label-3)] leading-relaxed">
                  {order.shipping?.province}، {order.shipping?.city}، {order.shipping?.address}
                  {order.shipping?.postalCode ? ` (کد پستی: ${order.shipping.postalCode})` : ''}
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
            <table className="w-full border-collapse text-start text-[11px]">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]/80 text-[var(--label-2)] font-black">
                  <th className="p-2.5 text-center w-10">ردیف</th>
                  <th className="p-2.5 text-start">شرح کالا یا خدمات</th>
                  <th className="p-2.5 text-center w-16">تعداد</th>
                  <th className="p-2.5 text-end">قیمت واحد</th>
                  <th className="p-2.5 text-end">مبلغ کل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {items.map((it, idx) => (
                  <tr key={idx} className="hover:bg-[var(--surface-2)]/30">
                    <td className="p-2.5 text-center text-[var(--label-3)] font-bold">{toPersianDigits(idx + 1)}</td>
                    <td className="p-2.5 font-bold text-[var(--label)]">
                      <div>{it.title}</div>
                      {it.variant && <div className="text-[9.5px] text-[var(--label-3)]">{it.variant}</div>}
                    </td>
                    <td className="p-2.5 text-center font-bold text-[var(--label)]">{toPersianDigits(it.qty)}</td>
                    <td className="p-2.5 text-end font-bold text-[var(--label-2)]">{fmtToman(it.price)}</td>
                    <td className="p-2.5 text-end font-black text-emerald-600 dark:text-emerald-400">
                      {fmtToman((Number(it.price) || 0) * (Number(it.qty) || 1))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Calculation & Status Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/30 p-3 space-y-1.5 text-[10.5px]">
              <div className="font-bold text-[var(--label-2)]">وضعیت پرداخت و ارسال:</div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-black text-[10px] ${payMeta.chip}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${payMeta.dot}`} />
                  <span>{payMeta.label}</span>
                </span>
                <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-black text-[10px] ${statusMeta.chip}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                  <span>{statusMeta.label}</span>
                </span>
              </div>
              {order.trackingCode && (
                <div className="pt-1 text-[var(--label-3)]">
                  کد رهگیری پستی: <span className="font-mono font-bold text-[var(--label)]" dir="ltr">{order.trackingCode}</span>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/30 p-3 space-y-1.5 text-[11px] font-bold">
              <div className="flex justify-between text-[var(--label-2)]">
                <span>جمع اقلام:</span>
                <span>{fmtToman(order.itemsTotal || items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0))}</span>
              </div>
              {Number(order.discountTotal) > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>تخفیف:</span>
                  <span>-{fmtToman(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--label-3)]">
                <span>هزینه حمل و نقل:</span>
                <span>{Number(order.shippingCost) > 0 ? fmtToman(order.shippingCost) : 'رایگان'}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-1.5 text-[12.5px] font-black text-[var(--label)]">
                <span>مبلغ نهایی فاکتور:</span>
                <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
