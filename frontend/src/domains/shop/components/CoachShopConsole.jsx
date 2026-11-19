import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman, calcDiscount } from '../lib/format.js'
import {
  fetchCoachShopProducts,
  fetchCoachShopOrders,
  updateCoachOrderStatus,
  updateCoachProduct,
  deleteCoachProduct,
  fetchCoachShopSettings,
  updateCoachShopSettings
} from '../lib/shop-api.js'
import { ORDER_STATUSES, orderStatusMeta, paymentMeta, canCancelOrder } from '../lib/order-status.js'
import CoachProductModal from './CoachProductModal.jsx'
import CoachShopStats from './CoachShopStats.jsx'
import CoachShopSettingsSheet from './CoachShopSettingsSheet.jsx'
import CoachProductShareModal from './CoachProductShareModal.jsx'
import CoachOrderInvoiceSheet from './CoachOrderInvoiceSheet.jsx'

const PRODUCT_FILTERS = [
  { id: 'all', label: 'همه کالاها' },
  { id: 'active', label: 'فعال و موجود' },
  { id: 'low_stock', label: 'کسری موجودی' },
  { id: 'out', label: 'ناموجود' },
  { id: 'inactive', label: 'غیرفعال' }
]

function StatCard({ label, value, tint = 'text-[var(--label)]' }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-center shadow-2xs">
      <div className={`text-[14px] font-black leading-6 ${tint}`}>{value}</div>
      <div className="mt-0.5 text-[9px] font-bold text-[var(--label-3)]">{label}</div>
    </div>
  )
}

function StatusChip({ status }) {
  const meta = orderStatusMeta(status)
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-black ${meta.chip}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

function PaymentChip({ order }) {
  const meta = paymentMeta(order.payment?.status)
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-0.5 text-[9.5px] font-black ${meta.chip}`}>
      <Icon name="creditCard" size={10} />
      {order.payment?.status === 'paid' ? 'پرداخت شده' : order.payment?.status === 'refunded' ? 'بازپرداخت شده' : 'پرداخت نشده'}
    </span>
  )
}

function OrderActions({ order, onConfirm, onVerifyReceipt, onRejectReceipt, onShip, onDeliver, onCancel, compact = false }) {
  const btn = compact
    ? 'rounded-xl px-3 py-1.5 text-[10.5px] font-black'
    : 'rounded-xl px-3.5 py-2 text-[11px] font-black'
  if (order.status === 'pending') {
    return (
      <>
        <button type="button" onClick={() => onConfirm(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
          تأیید و درخواست پرداخت
        </button>
        <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
          لغو
        </button>
      </>
    )
  }
  if (order.status === 'awaiting_payment') {
    return (
      <>
        <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 py-1">در انتظار پرداخت خریدار</span>
        <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
          لغو
        </button>
      </>
    )
  }
  if (order.status === 'receipt_submitted') {
    return (
      <>
        <button type="button" onClick={() => onVerifyReceipt(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
          تأیید فیش و شروع پردازش
        </button>
        <button type="button" onClick={() => onRejectReceipt(order)} className={`${btn} border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400`}>
          رد فیش
        </button>
        <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
          لغو
        </button>
      </>
    )
  }
  if (order.status === 'processing' || order.status === 'confirmed') {
    return (
      <>
        <button type="button" onClick={() => onShip(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
          ثبت ارسال و کد رهگیری
        </button>
        {canCancelOrder(order.status) && (
          <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
            لغو
          </button>
        )}
      </>
    )
  }
  if (order.status === 'shipped') {
    return (
      <button type="button" onClick={() => onDeliver(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
        تحویل داده شد
      </button>
    )
  }
  return null
}

function ShipModal({ order, busy, onClose, onSubmit }) {
  const [code, setCode] = useState(order?.trackingCode || '')
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={e => { e.preventDefault(); if (code.trim()) onSubmit(code.trim()) }}
        className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 text-start shadow-xl"
        dir="rtl"
      >
        <h3 className="text-[13px] font-black text-[var(--label)]">ثبت ارسال سفارش</h3>
        <p className="mt-1 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
          سفارش <span dir="ltr" className="font-black text-[var(--label-2)]">#{order?.number}</span> — کد رهگیری مرسوله را وارد کنید؛ برای خریدار نمایش داده می‌شود.
        </p>
        <input
          value={code}
          onChange={e => setCode(e.target.value)}
          dir="ltr"
          autoFocus
          placeholder="کد رهگیری پست یا پیک"
          className="mt-2.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
        />
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[11px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white disabled:opacity-50"
          >
            {busy ? 'در حال ثبت…' : 'ثبت ارسال'}
          </button>
        </div>
      </form>
    </div>
  )
}

function OrderDetailDrawer({
  order,
  busy,
  onClose,
  onConfirm,
  onVerifyReceipt,
  onRejectReceipt,
  onShip,
  onDeliver,
  onCancel,
  onPayment,
  onSaveNote,
  onPrintInvoice
}) {
  const [note, setNote] = useState(order.adminNote || '')
  const [zoomImage, setZoomImage] = useState(null)
  const [showRejectPrompt, setShowRejectPrompt] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const meta = orderStatusMeta(order.status)
  const history = [...(order.statusHistory || [])].reverse()

  const handleReject = () => {
    if (!rejectReason.trim()) return
    onRejectReceipt?.(order, rejectReason.trim())
    setShowRejectPrompt(false)
    setRejectReason('')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" dir="rtl">
      <button type="button" aria-label="بستن جزئیات" className="flex-1" onClick={onClose} />
      <div className="h-full w-full max-w-md overflow-y-auto border-s border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-black text-[var(--label)]" dir="ltr">#{order.number}</span>
            <StatusChip status={order.status} />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPrintInvoice?.(order)}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black text-emerald-700 dark:text-emerald-300 transition-colors hover:bg-emerald-500/20"
              title="چاپ فاکتور و برچسب پستی"
            >
              <Icon name="printer" size={12} />
              چاپ فاکتور
            </button>
            <button type="button" onClick={onClose} className="rounded-full p-1 text-[var(--label-3)] hover:bg-[var(--surface-2)]">
              <Icon name="xmark" size={16} />
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
              <Icon name="personCircle" size={14} className="text-[var(--label-3)]" />
              <span>{order.buyer?.name || 'خریدار'}</span>
              {order.buyer?.phone && <span dir="ltr" className="font-bold text-[var(--label-2)]">{order.buyer.phone}</span>}
            </div>
            <div className="mt-1.5 flex items-start gap-1.5 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
              <Icon name="mapPin" size={13} className="mt-0.5 shrink-0 text-[var(--label-3)]" />
              <span>
                {order.shipping?.province}، {order.shipping?.city}، {order.shipping?.address}
                {order.shipping?.postalCode ? ` — کد پستی ${order.shipping.postalCode}` : ''}
              </span>
            </div>
            {order.shipping?.note && (
              <p className="mt-1.5 rounded-lg bg-[var(--surface)] p-2 text-[10px] font-medium text-[var(--label-3)]">
                یادداشت خریدار: {order.shipping.note}
              </p>
            )}
            <div className="mt-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
              ثبت سفارش: {formatJalaliNumeric(order.createdAt)}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
            <div className="border-b border-[var(--border)] bg-[var(--surface-2)]/50 px-3 py-2 text-[11px] font-black text-[var(--label)]">
              اقلام سفارش
            </div>
            <div className="divide-y divide-[var(--border)]">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 p-3">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                    {item.image ? (
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                        <Icon name="package" size={15} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-1 text-[11px] font-black text-[var(--label)]">{item.title}</div>
                    <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
                      {item.variant ? `${item.variant} · ` : ''}
                      {toPersianDigits(item.qty)} × {fmtToman(item.unitPrice)}
                    </div>
                  </div>
                  <div className="shrink-0 text-[11px] font-black text-[var(--label)]">{fmtToman(item.lineTotal)}</div>
                </div>
              ))}
            </div>
            <div className="space-y-1 border-t border-[var(--border)] bg-[var(--surface-2)]/40 px-3 py-2.5 text-[10.5px] font-bold text-[var(--label-2)]">
              <div className="flex justify-between"><span>جمع اقلام</span><span>{fmtToman(order.itemsTotal)}</span></div>
              <div className="flex justify-between"><span>هزینه ارسال</span><span>{fmtToman(order.shippingCost)}</span></div>
              <div className="flex justify-between text-[12px] font-black text-[var(--label)]">
                <span>مبلغ کل</span>
                <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Seller Bank Details Snapshot */}
          {order.sellerBankInfo?.cardNumber && (
            <div className="rounded-2xl border border-purple-500/25 bg-purple-500/5 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-purple-700 dark:text-purple-300">
                <Icon name="creditCard" size={14} />
                <span>مشخصات حساب بانکی ابلاغ‌شده به خریدار</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[10.5px]">
                <div>
                  <span className="text-[var(--label-3)]">نام بانک: </span>
                  <span className="font-bold text-[var(--label)]">{order.sellerBankInfo.bankName || 'بانک مقصد'}</span>
                </div>
                <div>
                  <span className="text-[var(--label-3)]">صاحب حساب: </span>
                  <span className="font-bold text-[var(--label)]">{order.sellerBankInfo.cardHolder}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[var(--label-3)]">شماره کارت: </span>
                  <span dir="ltr" className="font-mono font-black text-[var(--label)]">{order.sellerBankInfo.cardNumber}</span>
                </div>
                {order.sellerBankInfo.iban && (
                  <div className="col-span-2">
                    <span className="text-[var(--label-3)]">شبا: </span>
                    <span dir="ltr" className="font-mono font-bold text-[var(--label)]">{order.sellerBankInfo.iban}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment Receipt Review Card */}
          {order.paymentReceipt?.image && (
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11.5px] font-black text-cyan-700 dark:text-cyan-300">
                  <Icon name="documentText" size={14} />
                  <span>فیش واریزی خریدار</span>
                </div>
                <span className="text-[9.5px] font-bold text-[var(--label-3)]">
                  {formatJalaliNumeric(order.paymentReceipt.submittedAt)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setZoomImage(order.paymentReceipt.image)}
                  className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)] shadow-xs"
                >
                  <img src={order.paymentReceipt.image} alt="رسید پرداخت" className="h-full w-full object-cover transition group-hover:scale-105" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100 text-white">
                    <Icon name="magnifier" size={18} />
                  </div>
                </button>
                <div className="min-w-0 flex-1 space-y-1 text-[11px]">
                  {order.paymentReceipt.refNumber && (
                    <div>
                      <span className="text-[var(--label-3)]">کد پیگیری: </span>
                      <span dir="ltr" className="font-mono font-black text-[var(--label)]">{order.paymentReceipt.refNumber}</span>
                    </div>
                  )}
                  {order.paymentReceipt.note && (
                    <div className="text-[10px] text-[var(--label-2)]">
                      <span className="text-[var(--label-3)]">یادداشت: </span>{order.paymentReceipt.note}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setZoomImage(order.paymentReceipt.image)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-600 dark:text-cyan-400 hover:underline pt-0.5"
                  >
                    <Icon name="magnifier" size={12} />
                    <span>مشاهده تصویر در اندازه کامل</span>
                  </button>
                </div>
              </div>

              {order.status === 'receipt_submitted' && (
                <div className="flex gap-2 pt-1 border-t border-cyan-500/20">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onVerifyReceipt(order)}
                    className="flex-1 rounded-xl bg-emerald-600 py-2 text-[11px] font-black text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
                  >
                    تأیید فیش و شروع پردازش
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setShowRejectPrompt(true)}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] font-black text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 disabled:opacity-50"
                  >
                    رد فیش (نامعتبر)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Past Rejections Log */}
          {Array.isArray(order.receiptRejections) && order.receiptRejections.length > 0 && (
            <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10.5px] font-black text-rose-600 dark:text-rose-400">
                <Icon name="xmark" size={12} />
                <span>سابقه رد فیش‌های قبلی</span>
              </div>
              {order.receiptRejections.map((rej, i) => (
                <div key={i} className="text-[10px] text-[var(--label-2)] border-t border-rose-500/15 pt-1">
                  <span className="font-bold text-rose-600 dark:text-rose-400">{formatJalaliNumeric(rej.at)}: </span>
                  <span>{rej.reason}</span>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border)] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-[var(--label)]">پرداخت (آفلاین)</span>
              <PaymentChip order={order} />
            </div>
            {order.payment?.note && (
              <p className="mt-1 text-[9.5px] font-medium text-[var(--label-3)]">{order.payment.note}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              {order.payment?.status !== 'paid' && order.status !== 'cancelled' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onPayment(order, 'paid')}
                  className="rounded-xl bg-emerald-600 px-3 py-1.5 text-[10.5px] font-black text-white disabled:opacity-50"
                >
                  ثبت پرداخت خریدار
                </button>
              )}
              {order.payment?.status === 'paid' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onPayment(order, 'refunded')}
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[10.5px] font-black text-rose-600 dark:text-rose-400 disabled:opacity-50"
                >
                  ثبت بازپرداخت
                </button>
              )}
            </div>
          </div>

          {order.trackingCode && (
            <div className="flex items-center justify-between rounded-2xl border border-indigo-500/25 bg-indigo-500/5 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black text-indigo-600 dark:text-indigo-300">
                <Icon name="bolt" size={13} />
                کد رهگیری مرسوله
              </span>
              <span dir="ltr" className="text-[11px] font-black text-[var(--label)]">{order.trackingCode}</span>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border)] p-3">
            <label className="text-[11px] font-black text-[var(--label)]">یادداشت مدیریت سفارش</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              placeholder="مثال: هماهنگی تلفنی انجام شد، ارسال با پیک ویژه"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
            />
            <div className="mt-1.5 flex justify-end">
              <button
                type="button"
                disabled={busy || note.trim() === (order.adminNote || '')}
                onClick={() => onSaveNote(order, note.trim())}
                className="rounded-xl bg-[var(--surface-2)] px-3 py-1.5 text-[10.5px] font-black text-[var(--label)] disabled:opacity-40"
              >
                ذخیره یادداشت
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] p-3">
            <div className="text-[11px] font-black text-[var(--label)]">تاریخچه وضعیت</div>
            <div className="mt-2 space-y-0">
              {history.map((h, idx) => {
                const m = orderStatusMeta(h.status)
                return (
                  <div key={idx} className="relative flex gap-2.5 pb-3 last:pb-0">
                    <div className="flex flex-col items-center">
                      <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${m.dot}`} />
                      {idx < history.length - 1 && <span className="w-px flex-1 bg-[var(--border)]" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-[10.5px] font-black text-[var(--label)]">
                        <span>{h.label || m.label}</span>
                        <span className="text-[9px] font-bold text-[var(--label-3)]">{formatJalaliNumeric(h.at)}</span>
                      </div>
                      {h.byName && <div className="text-[9px] font-bold text-[var(--label-3)]">توسط {h.byName}</div>}
                      {h.note && <div className="mt-0.5 text-[9.5px] font-medium leading-relaxed text-[var(--label-2)]">{h.note}</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pb-2">
            <OrderActions
              order={order}
              onConfirm={onConfirm}
              onVerifyReceipt={onVerifyReceipt}
              onRejectReceipt={() => setShowRejectPrompt(true)}
              onShip={onShip}
              onDeliver={onDeliver}
              onCancel={onCancel}
            />
          </div>
        </div>
      </div>

      {/* Reject Receipt Prompt Modal */}
      {showRejectPrompt && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4" dir="rtl">
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <span className="text-[12px] font-black text-rose-600 dark:text-rose-400">رد فیش واریزی خریدار</span>
              <button type="button" onClick={() => setShowRejectPrompt(false)} className="rounded-full p-1 text-[var(--label-3)]">
                <Icon name="xmark" size={16} />
              </button>
            </div>
            <p className="mt-2.5 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
              علت رد شدن فیش را بنویسید؛ خریدار پیام شما را دیده و فیش اصلاح‌شده می‌فرستد:
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="مثال: مبلغ واریزی کسری دارد یا شماره پیگیری ناخواناست..."
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden focus:border-rose-500"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRejectPrompt(false)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[11px] font-bold text-[var(--label-2)]"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={!rejectReason.trim()}
                onClick={handleReject}
                className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-[11px] font-black text-white disabled:opacity-40"
              >
                ثبت رد فیش
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-size Image Zoom Modal */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-2xl bg-black">
            <button
              type="button"
              onClick={() => setZoomImage(null)}
              className="absolute inset-s-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <Icon name="xmark" size={18} />
            </button>
            <img src={zoomImage} alt="رسید کامل" className="max-h-[90vh] max-w-[90vw] object-contain" />
          </div>
        </div>
      )}
    </div>
  )
}

function OnboardingCard({ onAdd }) {
  const steps = [
    { icon: 'plus', title: 'کالای خود را ثبت کنید', text: 'نام، قیمت، موجودی و هزینه ارسال را وارد کنید؛ کالا بلافاصله در فروشگاه دیده می‌شود.' },
    { icon: 'bell', title: 'سفارش‌ها را مدیریت کنید', text: 'هر سفارش را تأیید، با کد رهگیری ارسال و تحویل‌شده علامت بزنید.' },
    { icon: 'creditCard', title: 'تسویه و پیگیری', text: 'پرداخت آفلاین است؛ هنگام تحویل، پرداخت را ثبت کنید و فروش خود را در آمار ببینید.' }
  ]
  return (
    <div className="overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/8 via-[var(--surface)] to-[var(--surface)] p-4 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
          <Icon name="shoppingBag" size={20} />
        </div>
        <div>
          <h3 className="text-[13.5px] font-black text-[var(--label)]">فروشگاه خود را راه‌اندازی کنید</h3>
          <p className="mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">
            هنوز کالایی ثبت نکرده‌اید؛ در سه قدم فروش خود را شروع کنید.
          </p>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {steps.map((s, idx) => (
          <div key={s.title} className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-[11px] font-black text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(idx + 1)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
                <Icon name={s.icon} size={12} className="text-emerald-600 dark:text-emerald-400" />
                {s.title}
              </div>
              <p className="mt-0.5 text-[9.5px] font-medium leading-relaxed text-[var(--label-3)]">{s.text}</p>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-[12px] font-black text-white shadow-md shadow-emerald-600/25 transition-transform active:scale-[0.98]"
      >
        <Icon name="plus" size={15} />
        ثبت اولین کالا
      </button>
    </div>
  )
}

export default function CoachShopConsole({ coachId = '' }) {
  const toast = useUI(s => s.toast)

  const [tab, setTab] = useState('orders')
  const [products, setProducts] = useState([])
  const [taxonomy, setTaxonomy] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [orderStatus, setOrderStatus] = useState('all')
  const [orderSearch, setOrderSearch] = useState('')
  const [productFilter, setProductFilter] = useState('all')
  const [productSearch, setProductSearch] = useState('')

  const [modal, setModal] = useState(null)
  const [shipTarget, setShipTarget] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [showSettings, setShowSettings] = useState(false)
  const [shareProduct, setShareProduct] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)
  const initialized = useRef(false)

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const [productsData, ordersData] = await Promise.all([
        fetchCoachShopProducts({ coachId }),
        fetchCoachShopOrders({ coachId })
      ])
      setProducts(productsData.products || [])
      setTaxonomy(productsData.taxonomy || null)
      setOrders(ordersData.orders || [])
      if (!initialized.current) {
        initialized.current = true
        if ((productsData.products || []).length === 0) setTab('products')
      }
    } catch (err) {
      if (!silent) setError(err?.message || 'بارگذاری اطلاعات فروشگاه ناموفق بود')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [coachId])

  useEffect(() => { loadAll() }, [loadAll])

  const replaceOrder = useCallback(updated => {
    if (!updated?.id) return
    setOrders(prev => prev.map(o => (o.id === updated.id ? updated : o)))
  }, [])

  const changeStatus = useCallback(async (order, nextStatus, payload = {}, message = 'وضعیت سفارش به‌روزرسانی شد') => {
    setBusy(true)
    try {
      const updated = await updateCoachOrderStatus({ orderId: order.id, status: nextStatus, ...payload })
      replaceOrder(updated)
      toast?.(message)
      loadAll(true)
    } catch (err) {
      toast?.(err?.message || 'تغییر وضعیت ناموفق بود')
    } finally {
      setBusy(false)
    }
  }, [replaceOrder, toast, loadAll])

  const confirmOrder = order => {
    confirmSheet({
      title: 'تأیید سفارش',
      message: `سفارش #${order.number} تأیید شود و مشخصات حساب بانکی جهت واریز وجه و ارسال فیش به خریدار ابلاغ گردد؟`,
      confirmText: 'تأیید و ابلاغ پرداخت',
      onConfirm: () => changeStatus(order, 'awaiting_payment', {}, 'سفارش تأیید شد و به خریدار جهت واریز ابلاغ گردید')
    })
  }

  const verifyReceipt = order => {
    confirmSheet({
      title: `تأیید رسید پرداخت #${order.number}`,
      message: 'رسید پرداخت بررسی شد و مورد تأیید است؟ سفارش وارد مرحله پردازش و آماده‌سازی می‌شود.',
      confirmText: 'تأیید فیش و شروع پردازش',
      onConfirm: () => changeStatus(order, 'processing', {}, 'فیش واریزی تأیید شد و سفارش وارد مرحله پردازش شد')
    })
  }

  const rejectReceipt = (order, reason) => {
    changeStatus(order, 'awaiting_payment', { note: reason }, 'فیش پرداخت رد شد و وضعیت سفارش به در انتظار پرداخت برگشت')
  }

  const cancelOrder = order => {
    confirmSheet({
      title: 'لغو سفارش',
      message: `سفارش #${order.number} لغو شود؟ موجودی کالا به انبار برمی‌گردد.`,
      confirmText: 'لغو سفارش',
      danger: true,
      onConfirm: () => changeStatus(order, 'cancelled', { note: 'لغو توسط فروشنده' }, 'سفارش لغو شد')
    })
  }

  const deliverOrder = order => {
    changeStatus(order, 'delivered', {}, 'سفارش تحویل‌شده ثبت شد؛ پرداخت نیز تسویه شد')
  }

  const submitShip = async code => {
    if (!shipTarget) return
    await changeStatus(shipTarget, 'shipped', { trackingCode: code }, 'کد رهگیری ثبت شد و سفارش ارسال‌شده علامت خورد')
    setShipTarget(null)
  }

  const setPayment = (order, paymentStatus) => {
    if (paymentStatus === 'refunded') {
      confirmSheet({
        title: 'ثبت بازپرداخت',
        message: `مبلغ سفارش #${order.number} به خریدار بازپرداخت شد؟`,
        confirmText: 'ثبت بازپرداخت',
        danger: true,
        onConfirm: () => changeStatus(order, order.status, { paymentStatus }, 'بازپرداخت ثبت شد')
      })
      return
    }
    changeStatus(order, order.status, { paymentStatus }, 'پرداخت خریدار ثبت شد')
  }

  const saveNote = (order, note) => {
    changeStatus(order, order.status, { note }, 'یادداشت سفارش ذخیره شد')
  }

  const toggleProduct = async product => {
    setBusy(true)
    try {
      await updateCoachProduct({ id: product.id, active: !!product.deleted })
      toast?.(product.deleted ? 'کالا دوباره در فروشگاه نمایش داده می‌شود' : 'کالا از فروشگاه پنهان شد')
      loadAll(true)
    } catch (err) {
      toast?.(err?.message || 'تغییر وضعیت کالا ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  const removeProduct = product => {
    confirmSheet({
      title: 'حذف کالا',
      message: `«${product.title}» حذف شود؟ اگر سفارش در جریان داشته باشد، حذف انجام نمی‌شود.`,
      confirmText: 'حذف کالا',
      danger: true,
      onConfirm: async () => {
        try {
          await deleteCoachProduct(product.id)
          toast?.('کالا حذف شد')
          loadAll(true)
        } catch (err) {
          toast?.(err?.message || 'حذف کالا ناموفق بود')
        }
      }
    })
  }

  const stats = useMemo(() => {
    const open = orders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)).length
    const sales = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (Number(o.total) || 0), 0)
    const unpaid = orders.filter(o => o.payment?.status === 'unpaid' && o.status !== 'cancelled').length
    const active = products.filter(p => !p.deleted && p.isAvailable !== false).length
    return { open, sales, unpaid, active }
  }, [orders, products])

  const statusCounts = useMemo(() => {
    const counts = { all: orders.length }
    for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1
    return counts
  }, [orders])

  const visibleOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase()
    return orders
      .filter(o => orderStatus === 'all' || o.status === orderStatus)
      .filter(o => {
        if (!q) return true
        const haystack = [
          o.number,
          o.buyer?.name,
          o.buyer?.phone,
          o.trackingCode,
          ...(o.items || []).map(i => i.title)
        ].filter(Boolean).join(' ').toLowerCase()
        return haystack.includes(q)
      })
      .slice()
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  }, [orders, orderStatus, orderSearch])

  const visibleProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    return products
      .filter(p => {
        if (productFilter === 'active') return !p.deleted && p.isAvailable !== false && Number(p.stock) > 0
        if (productFilter === 'low_stock') return !p.deleted && p.isAvailable !== false && Number(p.stock) > 0 && Number(p.stock) <= 5
        if (productFilter === 'out') return !p.deleted && Number(p.stock) <= 0
        if (productFilter === 'inactive') return p.deleted || p.isAvailable === false
        return true
      })
      .filter(p => {
        if (!q) return true
        return [p.title, p.brand, p.categoryLabel].filter(Boolean).join(' ').toLowerCase().includes(q)
      })
  }, [products, productFilter, productSearch])

  const detailOrder = detailId ? orders.find(o => o.id === detailId) : null
  const hasProducts = products.length > 0

  return (
    <div className="space-y-3.5 text-start" dir="rtl">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatCard label="سفارش‌های باز" value={toPersianDigits(stats.open)} tint="text-amber-600 dark:text-amber-400" />
        <StatCard label="کالاهای فعال" value={toPersianDigits(stats.active)} tint="text-sky-600 dark:text-sky-400" />
        <StatCard label="فروش تحویل‌شده" value={fmtToman(stats.sales)} tint="text-emerald-600 dark:text-emerald-400" />
        <StatCard label="در انتظار پرداخت" value={toPersianDigits(stats.unpaid)} tint="text-rose-600 dark:text-rose-400" />
      </div>

      <div className="flex items-center gap-1.5">
        <div className="flex flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1 text-[11.5px] font-bold">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`flex-1 rounded-xl py-2 transition-all ${tab === 'orders' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            سفارش‌ها ({toPersianDigits(orders.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`flex-1 rounded-xl py-2 transition-all ${tab === 'products' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            کالاهای من ({toPersianDigits(products.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab('stats')}
            className={`flex-1 rounded-xl py-2 transition-all ${tab === 'stats' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            آمار فروش
          </button>
        </div>
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          title="تنظیمات ارسال و کدهای تخفیف"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:border-emerald-500 hover:text-emerald-600"
        >
          <Icon name="gear" size={16} />
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
          <span>{error}</span>
          <button type="button" onClick={() => loadAll()} className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-black text-white">
            تلاش مجدد
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(n => <div key={n} className="h-28 animate-pulse rounded-3xl bg-[var(--surface-2)]" />)}
        </div>
      )}

      {!loading && tab === 'orders' && (
        <>
          <div className="relative">
            <input
              value={orderSearch}
              onChange={e => setOrderSearch(e.target.value)}
              placeholder="جستجوی شماره سفارش، نام یا تلفن خریدار، کد رهگیری…"
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pe-9 ps-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden placeholder:text-[var(--label-3)] focus:border-emerald-500"
            />
            <div className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
              <Icon name="magnifier" size={15} />
            </div>
          </div>

          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
            {ORDER_STATUSES.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOrderStatus(item.id)}
                className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-[10.5px] font-bold transition-colors ${
                  orderStatus === item.id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                {item.label}
                {statusCounts[item.id] > 0 && (
                  <span className={`ms-1 rounded-full px-1.5 text-[9px] font-black ${orderStatus === item.id ? 'bg-white/20' : 'bg-[var(--surface-2)]'}`}>
                    {toPersianDigits(statusCounts[item.id])}
                  </span>
                )}
              </button>
            ))}
          </div>

          {visibleOrders.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-12 text-center shadow-xs">
              <Icon name="package" size={36} className="mx-auto mb-2 text-[var(--label-3)]" />
              <h4 className="text-[13px] font-black text-[var(--label)]">
                {orders.length === 0 ? 'هنوز سفارشی ثبت نشده است' : 'سفارشی با این فیلتر یافت نشد'}
              </h4>
              <p className="mt-1 text-[11px] font-medium text-[var(--label-3)]">
                {orders.length === 0
                  ? 'پس از ثبت اولین کالا، سفارش‌های خریداران اینجا نمایش داده می‌شود.'
                  : 'فیلتر وضعیت یا عبارت جستجو را تغییر دهید.'}
              </p>
              {orders.length === 0 && (
                <button
                  type="button"
                  onClick={() => { setTab('products'); setModal({}) }}
                  className="mt-3 inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-black text-white"
                >
                  <Icon name="plus" size={13} />
                  ثبت کالا برای شروع فروش
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleOrders.map(order => (
                <div key={order.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="text-[11.5px] font-black text-[var(--label)]" dir="ltr">#{order.number}</span>
                      <span className="truncate text-[9.5px] font-bold text-[var(--label-3)]">{formatJalaliNumeric(order.createdAt)}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <PaymentChip order={order} />
                      <StatusChip status={order.status} />
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-bold text-[var(--label-2)]">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="personCircle" size={12} className="text-[var(--label-3)]" />
                      {order.buyer?.name || 'خریدار'}
                      {order.buyer?.phone && <span dir="ltr" className="text-[var(--label)]">{order.buyer.phone}</span>}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="package" size={12} className="text-[var(--label-3)]" />
                      {(order.items || []).length > 1
                        ? `${toPersianDigits(order.items.length)} قلم · ${order.items[0]?.title || ''}`
                        : order.items?.[0]?.title || ''}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-[var(--border)] pt-2">
                    <span className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</span>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <OrderActions
                        order={order}
                        compact
                        onConfirm={confirmOrder}
                        onVerifyReceipt={verifyReceipt}
                        onRejectReceipt={rejectReceipt}
                        onShip={o => setShipTarget(o)}
                        onDeliver={deliverOrder}
                        onCancel={cancelOrder}
                      />
                      <button
                        type="button"
                        onClick={() => setDetailId(order.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[10.5px] font-black text-[var(--label)]"
                      >
                        <Icon name="fileText" size={11} />
                        جزئیات
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!loading && tab === 'products' && (
        <>
          {!hasProducts ? (
            <OnboardingCard onAdd={() => setModal({})} />
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    placeholder="جستجوی نام کالا یا برند…"
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pe-9 ps-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden placeholder:text-[var(--label-3)] focus:border-emerald-500"
                  />
                  <div className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
                    <Icon name="magnifier" size={15} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModal({})}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11px] font-black text-white shadow-xs transition-transform active:scale-95"
                >
                  <Icon name="plus" size={14} />
                  <span>کالای جدید</span>
                </button>
              </div>

              <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
                {PRODUCT_FILTERS.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setProductFilter(item.id)}
                    className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-[10.5px] font-bold transition-colors ${
                      productFilter === item.id
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {visibleProducts.length === 0 ? (
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-10 text-center shadow-xs">
                  <Icon name="tag" size={32} className="mx-auto mb-2 text-[var(--label-3)]" />
                  <h4 className="text-[12.5px] font-black text-[var(--label)]">کالایی با این فیلتر نیست</h4>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleProducts.map(product => {
                    const stock = Number(product.stock) || 0
                    const inactive = product.deleted || product.isAvailable === false
                    const discount = calcDiscount(product.originalPrice, product.price)
                    return (
                      <div key={product.id} className={`rounded-2xl border bg-[var(--surface)] p-3 shadow-2xs ${inactive ? 'border-[var(--border)] opacity-75' : 'border-[var(--border)]'}`}>
                        <div className="flex items-center gap-2.5">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                            {product.image ? (
                              <img src={product.image} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                                <Icon name="package" size={18} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <Link to={`/shop/${product.id}`} className="line-clamp-1 text-[12px] font-black text-[var(--label)] hover:text-emerald-600">
                              {product.title}
                            </Link>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[9px] font-bold">
                              <span className="whitespace-nowrap rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[var(--label-3)]">
                                {product.categoryLabel}
                              </span>
                              {product.deleted ? (
                                <span className="whitespace-nowrap rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[var(--label-3)]">پنهان از فروشگاه</span>
                              ) : product.isAvailable === false ? (
                                <span className="whitespace-nowrap rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[var(--label-3)]">توقف فروش</span>
                              ) : stock <= 0 ? (
                                <span className="whitespace-nowrap rounded-md bg-rose-500/10 px-1.5 py-0.5 text-rose-600 dark:text-rose-400">ناموجود</span>
                              ) : (
                                <>
                                  <span className={`whitespace-nowrap rounded-md px-1.5 py-0.5 ${stock <= 5 ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'}`}>
                                    موجودی: {toPersianDigits(stock)}
                                  </span>
                                  {stock <= 5 && (
                                    <span className="whitespace-nowrap rounded-md bg-amber-500/10 px-1.5 py-0.5 font-black text-amber-600 dark:text-amber-400">
                                      کسری موجودی
                                    </span>
                                  )}
                                </>
                              )}
                              {Number(product.openOrders) > 0 && (
                                <span className="whitespace-nowrap rounded-md bg-sky-500/10 px-1.5 py-0.5 text-sky-700 dark:text-sky-300">
                                  {toPersianDigits(product.openOrders)} سفارش باز
                                </span>
                              )}
                              {Number(product.soldQty) > 0 && (
                                <span className="whitespace-nowrap text-[var(--label-3)]">
                                  فروش: {toPersianDigits(product.soldQty)} عدد
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="shrink-0 text-end">
                            {discount > 0 && (
                              <div className="text-[9px] font-bold text-[var(--label-3)] line-through">{fmtToman(product.originalPrice)}</div>
                            )}
                            <div className="text-[12.5px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(product.price)}</div>
                            <div className="mt-0.5 text-[8.5px] font-bold text-[var(--label-3)]">
                              {Number(product.shippingCost) > 0 ? `ارسال ${fmtToman(product.shippingCost)}` : 'ارسال رایگان'}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)] pt-2">
                          <span className="text-[9px] font-bold text-[var(--label-3)]">
                            {product.deliveryDays || '۱ تا ۳ روز کاری'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => toggleProduct(product)}
                              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-black text-[var(--label-2)] disabled:opacity-50"
                            >
                              <Icon name={product.deleted ? 'checkCircle' : 'xmark'} size={11} />
                              {product.deleted ? 'فعال‌سازی' : 'پنهان کردن'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShareProduct(product)}
                              className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[10px] font-black text-indigo-700 dark:text-indigo-300"
                            >
                              <Icon name="share" size={11} />
                              اشتراک
                            </button>
                            <button
                              type="button"
                              onClick={() => setModal({ product })}
                              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black text-emerald-700 dark:text-emerald-300"
                            >
                              <Icon name="pencil" size={11} />
                              ویرایش
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProduct(product)}
                              aria-label={`حذف ${product.title}`}
                              className="inline-flex items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/5 p-1.5 text-rose-600 dark:text-rose-400"
                            >
                              <Icon name="trash" size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}

      {!loading && tab === 'stats' && (
        <CoachShopStats orders={orders} products={products} />
      )}

      {modal && (
        <CoachProductModal
          product={modal.product || null}
          taxonomy={taxonomy}
          onClose={() => setModal(null)}
          onSuccess={() => {
            toast?.(modal.product ? 'تغییرات کالا ذخیره شد' : 'کالای جدید ثبت شد و در فروشگاه نمایش داده می‌شود')
            loadAll(true)
          }}
        />
      )}

      {shipTarget && (
        <ShipModal
          order={shipTarget}
          busy={busy}
          onClose={() => setShipTarget(null)}
          onSubmit={submitShip}
        />
      )}

      {detailOrder && (
        <OrderDetailDrawer
          order={detailOrder}
          busy={busy}
          onClose={() => setDetailId(null)}
          onConfirm={confirmOrder}
          onVerifyReceipt={verifyReceipt}
          onRejectReceipt={rejectReceipt}
          onShip={o => setShipTarget(o)}
          onDeliver={deliverOrder}
          onCancel={cancelOrder}
          onPayment={setPayment}
          onSaveNote={saveNote}
          onPrintInvoice={o => setInvoiceOrder(o)}
        />
      )}

      {showSettings && (
        <CoachShopSettingsSheet
          coachId={coachId}
          onClose={() => setShowSettings(false)}
        />
      )}

      {shareProduct && (
        <CoachProductShareModal
          product={shareProduct}
          coachId={coachId}
          onClose={() => setShareProduct(null)}
        />
      )}

      {invoiceOrder && (
        <CoachOrderInvoiceSheet
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  )
}