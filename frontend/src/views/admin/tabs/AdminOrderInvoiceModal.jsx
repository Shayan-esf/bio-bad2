import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { orderStatusMeta, paymentMeta } from '@domains/shop/lib/order-status.js'

export default function AdminOrderInvoiceModal({ order, onClose }) {
  if (!order) return null

  const items = order.items || []
  const itemsTotal = items.reduce((sum, item) => sum + (Number(item?.lineTotal) || (Number(item?.unitPrice) * Number(item?.qty))), 0)
  const shippingCost = Number(order.shippingCost) || 0
  const discountAmount = Number(order.discountAmount) || 0
  const finalTotal = Number(order.total) || Math.max(0, itemsTotal + shippingCost - discountAmount)
  const statusInfo = orderStatusMeta(order.status)
  const paymentInfo = paymentMeta(order.payment?.status)

  const handlePrint = () => {
    window.print()
  }

  return (
    <div
      className="adm-modal overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      dir="rtl"
      style={{ width: 'min(98vw, 820px)', maxHeight: 'min(96vh, calc(100dvh - 20px))' }}
    >
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible !important;
          }
          #printable-invoice {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            height: auto !important;
            background: white !important;
            color: black !important;
            padding: 16px !important;
            box-shadow: none !important;
            border: none !important;
            z-index: 999999 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header with actions */}
      <div className="no-print flex shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--surface-2)] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Icon name="document" size={18} className="text-purple-500" />
          <span className="text-[13.5px] font-black text-[var(--label)]">
            فاکتور رسمی و برچسب پستی سفارش #{order.number}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-purple-700 active:scale-[0.98]"
          >
            <Icon name="printer" size={15} />
            <span>چاپ فاکتور</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[var(--label-3)] hover:bg-[var(--surface-3)]"
          >
            <Icon name="xmark" size={17} />
          </button>
        </div>
      </div>

      {/* Printable Invoice Body */}
      <div id="printable-invoice" className="min-h-0 flex-1 overflow-y-auto p-6 text-[var(--label)]">
        {/* Invoice Top Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-300 pb-4 dark:border-slate-700">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[20px] font-black text-purple-600 dark:text-purple-400">BIOPAD SHOP</span>
              <span className="text-[14px] font-bold text-slate-500">فروشگاه آنلاین ورزشی و سلامت</span>
            </div>
            <div className="mt-1 text-[11px] font-bold text-slate-500">
              صورت‌حساب رسمی و برگه تایید تحویل مرسوله
            </div>
          </div>
          <div className="text-left text-[11px] font-medium" dir="ltr">
            <div><span className="font-bold">Order No:</span> #{order.number}</div>
            <div><span className="font-bold">Date:</span> {order.createdAt ? formatJalaliNumeric(order.createdAt) : '-'}</div>
            {order.trackingCode && <div><span className="font-bold">Post Tracking:</span> {order.trackingCode}</div>}
          </div>
        </div>

        {/* Seller & Buyer Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Seller Box */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="text-[11px] font-black text-purple-600 dark:text-purple-400">مشخصات فروشنده</div>
            <div className="mt-1 text-[12px] font-black text-slate-900 dark:text-slate-100">
              {order.seller?.name || 'فروشگاه بیوپاد (فروش مستقیم)'}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-slate-500">
              نوع: {order.seller?.type === 'platform' ? 'پلتفرم مرکزی بیوپاد' : 'مربی / تأمین‌کننده همکار'}
            </div>
          </div>

          {/* Buyer Box */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">مشخصات خریدار و تحویل‌گیرنده</div>
            <div className="mt-1 text-[12px] font-black text-slate-900 dark:text-slate-100">
              {order.buyer?.name || order.shipping?.fullName || 'خریدار'}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-400">
              تلفن تماس: <span dir="ltr">{toPersianDigits(order.buyer?.phone || order.shipping?.phone || '-')}</span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">
              نشانی: {order.shipping?.province}، {order.shipping?.city} - {order.shipping?.address}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-400">
              کد پستی ۱۰ رقمی: <span dir="ltr">{toPersianDigits(order.shipping?.postalCode || '-')}</span>
            </div>
          </div>
        </div>

        {/* Order Items Table */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-right text-[11px]">
            <thead className="bg-slate-100 text-[10.5px] font-black text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="p-2.5 text-center w-10">ردیف</th>
                <th className="p-2.5">شرح کالا</th>
                <th className="p-2.5">تنوع / طعم</th>
                <th className="p-2.5 text-center">تعداد</th>
                <th className="p-2.5 text-left">قیمت واحد</th>
                <th className="p-2.5 text-left">مبلغ کل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                  <td className="p-2.5 text-center font-bold text-slate-400">{toPersianDigits(idx + 1)}</td>
                  <td className="p-2.5 font-black text-slate-800 dark:text-slate-100">{item.title}</td>
                  <td className="p-2.5 font-bold text-slate-500">{item.variant || '-'}</td>
                  <td className="p-2.5 text-center font-black text-slate-800 dark:text-slate-100">{toPersianDigits(item.qty || 1)}</td>
                  <td className="p-2.5 text-left font-bold text-slate-700 dark:text-slate-300">{fmtToman(item.unitPrice)}</td>
                  <td className="p-2.5 text-left font-black text-slate-900 dark:text-slate-100">{fmtToman(item.lineTotal || (item.unitPrice * (item.qty || 1)))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Totals */}
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 text-[10px] font-bold text-slate-500">
            <div>وضعیت سفارش: <span className="text-slate-800 dark:text-slate-200">{statusInfo?.label}</span></div>
            <div>وضعیت تسویه: <span className="text-slate-800 dark:text-slate-200">{paymentInfo?.label}</span></div>
            {order.adminNote && <div>یادداشت ادمین: {order.adminNote}</div>}
          </div>

          <div className="w-full sm:w-64 space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-[11px] dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>جمع اقلام:</span>
              <span className="font-bold">{fmtToman(itemsTotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>تخفیف ({order.coupon?.code || 'کوپن'}):</span>
                <span className="font-bold">-{fmtToman(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>هزینه بسته‌بندی و ارسال:</span>
              <span className="font-bold">{shippingCost > 0 ? fmtToman(shippingCost) : 'رایگان'}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5 text-[12px] font-black text-slate-900 dark:border-slate-700 dark:text-slate-100">
              <span>مبلغ نهایی قابل پرداخت:</span>
              <span className="text-purple-600 dark:text-purple-400">{fmtToman(finalTotal)}</span>
            </div>
          </div>
        </div>

        {/* Shipping Label / Packing Slip (برچسب جعبه پستی) */}
        <div className="mt-6 border-t-2 border-dashed border-slate-300 pt-5 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-400">برچسب جعبه پستی (محل برش و چسباندن روی کارتن مرسوله)</span>
            <span className="text-[10px] font-bold text-slate-400">شماره سفارش: #{order.number}</span>
          </div>

          <div className="mt-2 rounded-2xl border-2 border-slate-400 bg-white p-4 text-slate-900">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="border-b pb-2 sm:border-b-0 sm:border-l sm:pl-3 border-slate-200">
                <div className="text-[10px] font-black text-slate-500">فرستنده:</div>
                <div className="text-[12px] font-black">{order.seller?.name || 'مرکز توزیع بیوپاد'}</div>
                <div className="text-[10px] text-slate-600">پشتیبانی: ۰۲۱-۹۱۰۰۰۰۰۰</div>
                <div className="mt-1 text-[9.5px] text-slate-500">اقلام داخل بسته: {items.map(i => `${i.title} × ${i.qty || 1}`).join('، ')}</div>
              </div>

              <div>
                <div className="text-[10px] font-black text-purple-700">گیرنده مرسوله:</div>
                <div className="text-[13px] font-black">{order.buyer?.name || order.shipping?.fullName}</div>
                <div className="text-[11px] font-bold text-slate-800">
                  تلفن تماس: <span dir="ltr">{toPersianDigits(order.buyer?.phone || order.shipping?.phone || '')}</span>
                </div>
                <div className="text-[11px] font-medium text-slate-800">
                  نشانی: {order.shipping?.province}، {order.shipping?.city}، {order.shipping?.address}
                </div>
                <div className="mt-1 text-[11px] font-black text-purple-800">
                  کد پستی ۱۰ رقمی: <span dir="ltr">{toPersianDigits(order.shipping?.postalCode || '')}</span>
                </div>
              </div>
            </div>

            {order.trackingCode && (
              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 text-[10px] font-black">
                <span>کد رهگیری پستی / بارکد:</span>
                <span className="font-mono text-[12px] tracking-wider" dir="ltr">{order.trackingCode}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
