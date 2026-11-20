import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { orderStatusMeta, paymentMeta } from '@domains/shop/lib/order-status.js'

export default function AdminOrderDrawer({
  order,
  busy = false,
  onClose,
  onConfirm,
  onVerifyReceipt,
  onRejectReceipt,
  onShip,
  onDeliver,
  onCancel,
  onPayment,
  onSaveNote,
  onInvoice
}) {
  const [note, setNote] = useState(order.adminNote || '')
  const [zoomImage, setZoomImage] = useState(null)
  const [showRejectPrompt, setShowRejectPrompt] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const history = [...(order.statusHistory || [])].reverse()
  const isPlatform = order.seller?.type === 'platform'

  const handleReject = () => {
    if (!rejectReason.trim()) return
    onRejectReceipt?.(rejectReason.trim())
    setShowRejectPrompt(false)
    setRejectReason('')
  }

  return (
    <div
      className="adm-modal relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      dir="rtl"
      style={{ width: 'min(96vw, 520px)', maxHeight: 'min(94vh, calc(100dvh - 24px))' }}
    >
      <div className="flex h-full max-h-full flex-col">
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] p-4">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-black text-[var(--label)]" dir="ltr">#{order.number}</span>
            <span className={`rounded-lg px-2 py-0.5 text-[10px] font-black ${orderStatusMeta(order.status).chip}`}>
              {orderStatusMeta(order.status).label}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {onInvoice && (
              <button
                type="button"
                onClick={() => onInvoice(order)}
                className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10.5px] font-black text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 transition"
                title="چاپ فاکتور و برچسب پستی"
              >
                <Icon name="printer" size={13} />
                <span>فاکتور / برچسب</span>
              </button>
            )}
            <button type="button" onClick={onClose} className="rounded-full p-1 text-[var(--label-3)] hover:bg-[var(--surface-2)]">
              <Icon name="xmark" size={16} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
          {order.refundDetails && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-3 text-[11px] space-y-1">
              <div className="flex items-center gap-1.5 font-black text-rose-600 dark:text-rose-400">
                <Icon name="shield" size={14} />
                <span>اطلاعات عودت وجه / مرجوعی</span>
              </div>
              {order.refundDetails.reason && (
                <div className="text-[10px] text-[var(--label)]">
                  <span className="font-bold">علت: </span>{order.refundDetails.reason}
                </div>
              )}
              {order.refundDetails.amount > 0 && (
                <div className="text-[10px] text-[var(--label)]">
                  <span className="font-bold">مبلغ مسترد شده: </span>{fmtToman(order.refundDetails.amount)}
                </div>
              )}
              {order.refundDetails.iban && (
                <div className="text-[10px] text-[var(--label)]" dir="ltr">
                  <span className="font-bold">IBAN: </span>{order.refundDetails.iban}
                </div>
              )}
              {order.refundDetails.refNumber && (
                <div className="text-[10px] text-[var(--label)]" dir="ltr">
                  <span className="font-bold">Ref: </span>{order.refundDetails.refNumber}
                </div>
              )}
            </div>
          )}
          <div className={`flex items-center gap-2.5 rounded-2xl border p-3 ${isPlatform ? 'border-blue-500/25 bg-blue-500/5' : 'border-emerald-500/25 bg-emerald-500/5'}`}>
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isPlatform ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
              <Icon name={isPlatform ? 'shield' : 'personCircle'} size={17} />
            </div>
            <div className="min-w-0">
              <div className="text-[11.5px] font-black text-[var(--label)]">
                فروشنده: {isPlatform ? 'بیوپاد (فروش مستقیم)' : order.seller?.name || 'مربی'}
              </div>
              <div className="text-[9.5px] font-bold text-[var(--label-3)]">
                {isPlatform ? 'ارسال و تسویه توسط پلتفرم' : 'ارسال و تسویه توسط مربی'}
              </div>
            </div>
          </div>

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
                  <span className="font-bold text-[var(--label)]">{order.sellerBankInfo.bankName || 'بانک مرکزی'}</span>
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
                    onClick={onVerifyReceipt}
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
              <span className={`rounded-lg px-2 py-0.5 text-[9.5px] font-black ${paymentMeta(order.payment?.status).chip}`}>
                {paymentMeta(order.payment?.status).label}
              </span>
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
            <label className="text-[11px] font-black text-[var(--label)]">یادداشت مدیریت</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              placeholder="یادداشت داخلی درباره این سفارش…"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden focus:border-purple-500"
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
            <div className="mt-2">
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

          <div className="flex flex-wrap items-center justify-end gap-2 pb-2">
            {order.status === 'pending' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onConfirm(order)}
                className="rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-black text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
              >
                تأیید سفارش و درخواست پرداخت
              </button>
            )}
            {order.status === 'awaiting_payment' && (
              <div className="me-auto text-[10.5px] font-bold text-purple-600 dark:text-purple-400">
                در انتظار واریز وجه و ارسال فیش توسط خریدار
              </div>
            )}
            {order.status === 'receipt_submitted' && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onVerifyReceipt(order)}
                  className="rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-black text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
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
              </>
            )}
            {(order.status === 'processing' || order.status === 'confirmed') && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onShip(order)}
                className="rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-black text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
              >
                ثبت ارسال و کد رهگیری
              </button>
            )}
            {order.status === 'shipped' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onDeliver(order)}
                className="rounded-xl bg-emerald-600 px-3.5 py-2 text-[11px] font-black text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
              >
                تحویل داده شد
              </button>
            )}
            {['pending', 'awaiting_payment', 'receipt_submitted', 'processing', 'confirmed'].includes(order.status) && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onCancel(order)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-[11px] font-black text-[var(--label-2)] disabled:opacity-50"
              >
                لغو سفارش
              </button>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Reject Receipt Prompt Modal */}
      {showRejectPrompt && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4" dir="rtl">
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <span className="text-[12px] font-black text-rose-600 dark:text-rose-400">رد فیش واریزی خریدار</span>
              <button type="button" onClick={() => setShowRejectPrompt(false)} className="rounded-full p-1 text-[var(--label-3)]">
                <Icon name="xmark" size={16} />
              </button>
            </div>
            <p className="mt-2.5 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
              علت رد شدن فیش را بنویسید؛ این پیام به خریدار نمایش داده می‌شود تا بتواند فیش اصلاح‌شده را مجدداً ارسال کند:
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
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-2xl bg-black">
            <button
              type="button"
              onClick={() => setZoomImage(null)}
              className="absolute start-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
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