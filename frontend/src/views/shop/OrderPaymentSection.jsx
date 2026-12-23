import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { fmtToman } from '@domains/shop/lib/format.js'

function formatCard(digits = '') {
  return String(digits).replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ')
}

export default function OrderPaymentSection({ order, onUploadReceipt, onZoomImage, toast }) {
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
