import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { fetchShopOrders, cancelShopOrder, uploadOrderReceipt } from '@domains/shop/lib/shop-api.js'
import {
  ORDER_STATUSES,
  orderStatusMeta,
  paymentMeta,
  canCancelOrder
} from '@domains/shop/lib/order-status.js'
import { InvoiceSheet } from '@domains/shop/index.js'

const ORDER_STATUS_ARTWORK = {
  awaiting_payment: 'billingCard',
  receipt_submitted: 'billingReceipt',
  processing: 'shopOrder',
  confirmed: 'shieldCheck',
  shipped: 'shopDelivery',
}

function StatusChip({ status }) {
  const meta = orderStatusMeta(status)
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-black ${meta.chip}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      <span>{meta.label}</span>
    </span>
  )
}

function formatCard(digits = '') {
  return String(digits).replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ')
}

function OrderPaymentSection({ order, onUploadReceipt, onZoomImage, toast }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [refNumber, setRefNumber] = useState('')
  const [note, setNote] = useState('')
  const [uploading, setUploading] = useState(false)
  const [showEdit, setShowEdit] = useState(false)

  const copy = (val, label) => {
    if (!val) return
    navigator.clipboard?.writeText(val)
    toast?.(`${label} کپی شد`)
  }

  const handleFileChange = e => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) {
      toast?.('حجم تصویر نباید بیشتر از ۵ مگابایت باشد')
      return
    }
    setFile(f)
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target?.result)
    reader.readAsDataURL(f)
  }

  const handleUploadSubmit = async e => {
    e.preventDefault()
    if (!preview) {
      toast?.('لطفاً تصویر فیش یا اسکرین‌شات واریز را انتخاب کنید')
      return
    }
    setUploading(true)
    try {
      await onUploadReceipt(order.id, {
        image: preview,
        refNumber: refNumber.trim(),
        note: note.trim()
      })
      toast?.('رسید پرداخت با موفقیت ارسال شد')
      setFile(null)
      setPreview(null)
      setShowEdit(false)
    } catch (err) {
      toast?.(err?.message || 'ارسال رسید پرداخت ناموفق بود')
    } finally {
      setUploading(false)
    }
  }

  // Pending initial review
  if (order.status === 'pending') {
    return (
      <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3 text-[10.5px] leading-relaxed text-amber-800 dark:text-amber-200">
        <div className="flex items-center gap-1.5 font-black text-amber-700 dark:text-amber-300">
          <Icon name="clock" size={13} />
          <span>سفارش در صف بررسی فروشنده</span>
        </div>
        <p className="mt-1 text-[10px] text-[var(--label-2)]">
          درخواست سفارش شما ثبت شد. پس از بررسی و تأیید فروشنده، اطلاعات حساب بانکی جهت واریز و ارسال فیش در همین بخش نمایش داده می‌شود.
        </p>
      </div>
    )
  }

  // Processing stage
  if (order.status === 'processing') {
    return (
      <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-3 text-[10.5px] leading-relaxed text-blue-800 dark:text-blue-200">
        <div className="flex items-center gap-1.5 font-black text-blue-700 dark:text-blue-300">
          <IllustratedIcon name="shopOrder" size={20} />
          <span>پرداخت تأیید شد — در حال پردازش و آماده‌سازی</span>
        </div>
        <p className="mt-1 text-[10px] text-[var(--label-2)]">
          فیش پرداخت شما توسط فروشنده تأیید شد و اقلام در حال آماده‌سازی و بسته‌بندی برای ارسال هستند.
        </p>
      </div>
    )
  }

  // Receipt submitted and waiting for verification
  if (order.status === 'receipt_submitted' && !showEdit) {
    return (
      <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-cyan-700 dark:text-cyan-300">
            <IllustratedIcon name="billingReceipt" size={22} />
            <span>رسید پرداخت ارسال شد</span>
          </div>
          <span className="text-[9.5px] font-bold text-[var(--label-3)]">
            در انتظار بررسی فروشنده
          </span>
        </div>

        <div className="flex items-center gap-3">
          {order.paymentReceipt?.image && (
            <button
              type="button"
              onClick={() => onZoomImage(order.paymentReceipt.image)}
              className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)] shadow-xs"
            >
              <img src={order.paymentReceipt.image} alt="رسید ارسالی" className="h-full w-full object-cover transition group-hover:scale-105" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100 text-white">
                <Icon name="magnifier" size={15} />
              </div>
            </button>
          )}
          <div className="min-w-0 flex-1 space-y-1 text-[10.5px]">
            {order.paymentReceipt?.refNumber && (
              <div>
                <span className="text-[var(--label-3)]">کد پیگیری: </span>
                <span dir="ltr" className="font-mono font-black text-[var(--label)]">{order.paymentReceipt.refNumber}</span>
              </div>
            )}
            <p className="text-[10px] leading-relaxed text-[var(--label-2)]">
              رسید شما به دست فروشنده رسید و به زودی پس از مطابقت با حساب بانکی تایید می‌شود.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-1 border-t border-cyan-500/20">
          <button
            type="button"
            onClick={() => setShowEdit(true)}
            className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300 hover:underline"
          >
            ارسال مجدد فیش اصلاح‌شده
          </button>
        </div>
      </div>
    )
  }

  // Awaiting payment or user clicked re-upload
  if (order.status === 'awaiting_payment' || showEdit) {
    const bank = order.sellerBankInfo || {}
    const lastRejection = Array.isArray(order.receiptRejections) && order.receiptRejections[order.receiptRejections.length - 1]

    return (
      <div className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11.5px] font-black text-purple-700 dark:text-purple-300">
            <IllustratedIcon name="billingCard" size={22} />
            <span>واریز کارت‌به‌کارت و ارسال رسید</span>
          </div>
          <span className="rounded-lg bg-purple-500/10 px-2 py-0.5 text-[9.5px] font-black text-purple-700 dark:text-purple-300">
            مبلغ: {fmtToman(order.total)}
          </span>
        </div>

        {/* Warning if previous slip was rejected */}
        {lastRejection && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-[10.5px] space-y-0.5">
            <div className="flex items-center gap-1 font-black text-rose-600 dark:text-rose-400">
              <Icon name="xmark" size={12} />
              <span>فیش قبلی مورد تأیید فروشنده قرار نگرفت</span>
            </div>
            <p className="text-[10px] text-[var(--label-2)]">
              علت رد: <span className="font-bold text-[var(--label)]">{lastRejection.reason}</span>
            </p>
          </div>
        )}

        {/* Bank Account Info Card */}
        {bank.cardNumber ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--label-3)]">صاحب حساب:</span>
              <span className="font-black text-[var(--label)]">{bank.cardHolder || 'فروشگاه'}</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--label-3)]">بانک:</span>
              <span className="font-bold text-[var(--label)]">{bank.bankName || 'بانک مقصد'}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-[var(--surface-2)] p-2">
              <div className="text-start">
                <div className="text-[9.5px] font-bold text-[var(--label-3)]">شماره کارت</div>
                <div dir="ltr" className="font-mono text-[12px] font-black text-[var(--label)]">
                  {formatCard(bank.cardNumber)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copy(bank.cardNumber, 'شماره کارت')}
                className="flex items-center gap-1 rounded-lg bg-purple-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-2xs hover:bg-purple-700"
              >
                <Icon name="clipboard" size={11} />
                <span>کپی شماره کارت</span>
              </button>
            </div>
            {bank.iban && (
              <div className="flex items-center justify-between rounded-lg bg-[var(--surface-2)] p-2 text-[10px]">
                <div className="text-start">
                  <div className="text-[9px] font-bold text-[var(--label-3)]">شماره شبا</div>
                  <div dir="ltr" className="font-mono font-bold text-[var(--label)]">{bank.iban}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copy(bank.iban, 'شماره شبا')}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[9.5px] font-bold text-[var(--label-2)]"
                >
                  کپی شبا
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-[var(--surface)] p-2.5 text-[10.5px] text-[var(--label-2)]">
            شماره کارت ثبت‌نشده است؛ لطفاً جهت دریافت شماره کارت با پشتیبانی یا فروشنده تماس بگیرید.
          </div>
        )}

        {/* Upload Form */}
        <form onSubmit={handleUploadSubmit} className="space-y-2 pt-1 border-t border-purple-500/20">
          <div className="text-[10.5px] font-black text-[var(--label)]">بارگذاری تصویر فیش پرداخت *</div>

          {preview ? (
            <div className="relative flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
              <img src={preview} alt="پیش‌نمایش رسید" className="h-16 w-16 rounded-lg object-cover" />
              <div className="min-w-0 flex-1 text-[10px]">
                <div className="font-bold text-[var(--label)]">{file?.name || 'تصویر رسید'}</div>
                <button
                  type="button"
                  onClick={() => { setFile(null); setPreview(null) }}
                  className="mt-1 text-rose-600 dark:text-rose-400 font-bold hover:underline"
                >
                  حذف و انتخاب مجدد
                </button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-purple-400/40 bg-[var(--surface)] p-3 text-center cursor-pointer hover:border-purple-500">
              <Icon name="camera" size={20} className="text-purple-600 dark:text-purple-400 mb-1" />
              <span className="text-[11px] font-bold text-[var(--label)]">انتخاب عکس رسید یا اسکرین‌شات واریز</span>
              <span className="text-[9.5px] text-[var(--label-3)] mt-0.5">فرمت JPG یا PNG تا سقف ۵ مگابایت</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-[var(--label-2)]">شماره پیگیری / ارجاع</label>
              <input
                type="text"
                dir="ltr"
                value={refNumber}
                onChange={e => setRefNumber(e.target.value)}
                placeholder="مثال: ۱۲۳۴۵۶"
                className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-mono text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[var(--label-2)]">یادداشت برای فروشنده</label>
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="اختیاری..."
                className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={uploading || !preview}
              className="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 text-[11.5px] font-black text-white shadow-xs hover:bg-purple-700 disabled:opacity-50"
            >
              <Icon name="checkCircle" size={14} />
              <span>{uploading ? 'در حال ارسال رسید…' : 'ثبت و ارسال رسید پرداخت'}</span>
            </button>
            {showEdit && (
              <button
                type="button"
                onClick={() => setShowEdit(false)}
                className="h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[11px] font-bold text-[var(--label-2)]"
              >
                انصراف
              </button>
            )}
          </div>
        </form>
      </div>
    )
  }

  return null
}

function OrderCard({ order, onCancel, onUploadReceipt, onZoomImage, onViewInvoice, toast }) {
  const meta = orderStatusMeta(order.status)
  const payment = paymentMeta(order.payment?.status)
  const items = Array.isArray(order.items) ? order.items : []
  const sellerName = order.seller?.name || (order.seller?.type === 'platform' ? 'بیوپاد' : 'فروشنده')

  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)]">
            <IllustratedIcon name={ORDER_STATUS_ARTWORK[order.status] || meta.icon} size={18} />
          </span>
          <div>
            <div className="text-[11.5px] font-black text-[var(--label)]" dir="ltr">#{order.number}</div>
            <div className="text-[9.5px] font-bold text-[var(--label-3)]">
              {formatJalaliNumeric(order.createdAt)}
            </div>
          </div>
        </div>
        <StatusChip status={order.status} />
      </div>

      <div className="space-y-2 px-3.5 py-3">
        <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-2)]">
          <Icon name={order.seller?.type === 'platform' ? 'shield' : 'personCircle'} size={12} className="text-[var(--label-3)]" />
          <span>فروشنده: {sellerName}</span>
        </div>

        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={`${item.productId}-${idx}`} className="flex items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[var(--surface-2)]">
                {item.image ? (
                  <img src={item.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                    <IllustratedIcon name="shopOrder" size={24} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/shop/${item.productId}`}
                  className="line-clamp-1 text-[11.5px] font-black text-[var(--label)] hover:text-emerald-600"
                >
                  {item.title}
                </Link>
                <div className="flex items-center gap-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
                  {item.variant && <span className="line-clamp-1">{item.variant}</span>}
                  <span>×{toPersianDigits(item.qty)}</span>
                </div>
              </div>
              <div className="text-[11.5px] font-black text-[var(--label)]">{fmtToman(item.lineTotal)}</div>
            </div>
          ))}
        </div>

        <div className="space-y-1 border-t border-[var(--border)] pt-2 text-[10.5px] font-bold">
          <div className="flex justify-between text-[var(--label-3)]">
            <span>هزینه ارسال</span>
            <span>{Number(order.shippingCost) > 0 ? fmtToman(order.shippingCost) : 'رایگان'}</span>
          </div>
          <div className="flex justify-between text-[12px] font-black text-[var(--label)]">
            <span>مبلغ کل سفارش</span>
            <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-md px-2 py-0.5 text-[9.5px] font-black ${payment.chip}`}>
            {payment.label}
          </span>
          {order.trackingCode && (
            <div className="flex items-center gap-1.5 rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)]">
              <span>کد رهگیری:</span>
              <a
                href={`https://tracking.post.ir/?id=${order.trackingCode}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-blue-600 dark:text-blue-400 hover:underline"
                dir="ltr"
                title="مشاهده وضعیت در سامانه پست"
              >
                {order.trackingCode}
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(order.trackingCode)
                  toast?.('کد رهگیری پستی کپی شد')
                }}
                className="text-[var(--label-3)] hover:text-[var(--label)] p-0.5"
                title="کپی کد رهگیری"
              >
                <Icon name="copy" size={11} />
              </button>
            </div>
          )}
        </div>

        {/* Payment & Receipt Interactive Workflow */}
        <OrderPaymentSection
          order={order}
          onUploadReceipt={onUploadReceipt}
          onZoomImage={onZoomImage}
          toast={toast}
        />

        {order.shipping?.address && (
          <div className="rounded-xl bg-[var(--surface-2)] p-2.5 text-[10px] font-medium leading-relaxed text-[var(--label-2)]">
            <div className="mb-0.5 flex items-center gap-1 font-black text-[var(--label)]">
              <Icon name="mapPin" size={11} />
              <span>{order.shipping.fullName}</span>
              <span className="font-bold text-[var(--label-3)]">{order.shipping.phone}</span>
            </div>
            <p>
              {order.shipping.province}، {order.shipping.city}، {order.shipping.address}
              {order.shipping.postalCode ? ` — کد پستی ${order.shipping.postalCode}` : ''}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => onViewInvoice?.(order)}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[10.5px] font-black text-[var(--label-2)] hover:text-[var(--label)] transition-colors"
          >
            <Icon name="document" size={12} />
            <span>مشاهده فاکتور</span>
          </button>

          {canCancelOrder(order.status) && (
            <button
              type="button"
              onClick={() => onCancel(order)}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-1.5 text-[10.5px] font-black text-rose-600 dark:text-rose-400"
            >
              <Icon name="xmark" size={12} />
              <span>لغو سفارش</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ShopOrdersView() {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const [status, setStatus] = useState('all')
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [zoomImage, setZoomImage] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchShopOrders({ status })
      setOrders(data.orders || [])
      setStats(data.stats || {})
    } catch (err) {
      setError(err?.message || 'بارگذاری سفارش‌ها ناموفق بود')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => { load() }, [load])

  const totals = useMemo(() => ({
    total: Number(stats.total ?? stats.all ?? orders.length) || 0,
    pending: Number(stats.pending) || 0,
    shipped: Number(stats.shipped) || 0,
    delivered: Number(stats.delivered) || 0
  }), [stats, orders.length])

  const handleCancel = order => {
    confirmSheet({
      title: 'لغو سفارش',
      message: `سفارش #${order.number} لغو شود؟ این کار قابل بازگشت نیست.`,
      confirmText: 'لغو سفارش',
      danger: true,
      onConfirm: async () => {
        try {
          await cancelShopOrder(order.id, 'لغو توسط خریدار')
          toast?.('سفارش لغو شد')
          load()
        } catch (err) {
          toast?.(err?.message || 'لغو سفارش ناموفق بود')
        }
      }
    })
  }

  const handleUploadReceipt = async (orderId, payload) => {
    await uploadOrderReceipt({ orderId, ...payload })
    load()
  }

  return (
    <div className="narrow pb-24 text-start" dir="rtl">
      <PageHeader
        title="سفارش‌های من"
        subtitle="پیگیری وضعیت سفارش‌های فروشگاه"
        icon="shopOrder"
        iconColor="blue"
        backTo="/shop"
      />

      <div className="px-4">
        {/* Stats */}
        <div className="mb-3 grid grid-cols-3 gap-2">
          {[
            { key: 'pending', label: 'در انتظار تأیید', value: totals.pending, tint: 'text-amber-600 dark:text-amber-400' },
            { key: 'shipped', label: 'در راه', value: totals.shipped, tint: 'text-indigo-600 dark:text-indigo-400' },
            { key: 'delivered', label: 'تحویل شده', value: totals.delivered, tint: 'text-emerald-600 dark:text-emerald-400' }
          ].map(item => (
            <div key={item.key} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-center shadow-2xs">
              <div className={`text-[16px] font-black ${item.tint}`}>{toPersianDigits(item.value)}</div>
              <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Status filters */}
        <div className="no-scrollbar -mx-4 mb-3 flex items-center gap-1.5 overflow-x-auto px-4">
          {ORDER_STATUSES.map(item => {
            const active = status === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatus(item.id)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        {error && (
          <div className="mb-3 flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
            <span>{error}</span>
            <button
              type="button"
              onClick={load}
              className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-black text-white"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {loading && (
          <div className="space-y-3">
            {[1, 2].map(n => (
              <div key={n} className="h-40 animate-pulse rounded-3xl bg-[var(--surface-2)]" />
            ))}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-14 text-center shadow-xs">
            <IllustratedIcon name="shopOrder" size={66} className="mx-auto mb-2 text-[var(--label-3)]" />
            <h4 className="text-[13px] font-black text-[var(--label)]">هنوز سفارشی ثبت نکرده‌اید</h4>
            <p className="mt-1 text-[11px] font-medium text-[var(--label-3)]">
              کالای مورد نظرتان را از فروشگاه انتخاب کنید.
            </p>
            <button
              type="button"
              onClick={() => nav('/shop')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-[11.5px] font-black text-white shadow-xs"
            >
              <IllustratedIcon name="shopStore" size={22} />
              <span>رفتن به فروشگاه</span>
            </button>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onCancel={handleCancel}
                onUploadReceipt={handleUploadReceipt}
                onZoomImage={setZoomImage}
                onViewInvoice={setInvoiceOrder}
                toast={toast}
              />
            ))}
          </div>
        )}
      </div>

      {/* Official Order Invoice Modal */}
      {invoiceOrder && (
        <InvoiceSheet
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}

      {/* Full-size Image Zoom Modal */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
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
