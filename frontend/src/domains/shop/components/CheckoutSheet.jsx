import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { IRAN_PROVINCES } from '../lib/provinces.js'
import { fmtToman } from '../lib/format.js'
import { fetchShopAddress, createShopOrder, validateShopCoupon } from '../lib/shop-api.js'

const EMPTY = {
  fullName: '',
  phone: '',
  province: '',
  city: '',
  address: '',
  postalCode: '',
  note: ''
}

const latin = value => String(value ?? '')
  .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

function validate(form) {
  if (!form.fullName.trim() || form.fullName.trim().length < 3) return 'نام و نام خانوادگی گیرنده را کامل وارد کنید'
  if (!/^09\d{9}$/.test(latin(form.phone).replace(/\D/g, ''))) return 'شماره موبایل گیرنده باید ۱۱ رقم و با ۰۹ شروع شود'
  if (!form.province) return 'استان را انتخاب کنید'
  if (!form.city.trim() || form.city.trim().length < 2) return 'شهر را وارد کنید'
  if (!form.address.trim() || form.address.trim().length < 10) return 'نشانی کامل پستی را (حداقل ۱۰ کاراکتر شامل خیابان و پلاک) وارد کنید'
  if (!/^\d{10}$/.test(latin(form.postalCode).replace(/\D/g, ''))) return 'کد پستی باید دقیقاً ۱۰ رقم باشد'
  return ''
}

export default function CheckoutSheet({
  product,
  offer,
  variant = '',
  qty: initialQty = 1,
  items: initialItems,
  seller: customSeller,
  onClose,
  onSuccess
}) {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)

  const isMultiItem = Array.isArray(initialItems) && initialItems.length > 0
  const maxQty = Math.max(1, Math.min(10, Number(offer?.stock) || 10))
  const [qty, setQty] = useState(Math.min(Math.max(1, Number(initialQty) || 1), maxQty))

  const [form, setForm] = useState(EMPTY)
  const [saveAddress, setSaveAddress] = useState(true)
  const [loadingAddress, setLoadingAddress] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  // Payment method: 'online' | 'offline'
  const [paymentMethod, setPaymentMethod] = useState('offline')
  const [gatewayOpen, setGatewayOpen] = useState(false)
  const [gatewaySimulating, setGatewaySimulating] = useState(false)

  // Coupons
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [couponBusy, setCouponBusy] = useState(false)

  const activeItems = useMemo(() => {
    if (isMultiItem) return initialItems
    if (!product || !offer) return []
    return [{
      productId: product.id,
      offerId: offer.id,
      title: product.title,
      image: product.image || (product.images || [])[0] || '',
      price: Number(offer.price) || 0,
      originalPrice: Number(offer.originalPrice) || 0,
      qty,
      variant,
      shippingCost: Math.max(0, Number(offer.shippingCost) || 0),
      sellerName: offer.sellerName || offer.coachName || 'بیوپاد',
      sellerType: offer.sellerType || 'platform'
    }]
  }, [isMultiItem, initialItems, product, offer, qty, variant])

  const subtotal = useMemo(() => {
    return activeItems.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 1), 0)
  }, [activeItems])

  const shippingCost = useMemo(() => {
    return activeItems.reduce((max, it) => Math.max(max, Number(it.shippingCost) || 0), 0)
  }, [activeItems])

  const discountAmount = appliedCoupon ? Number(appliedCoupon.discountAmount) || 0 : 0
  const total = useMemo(() => Math.max(0, subtotal + shippingCost - discountAmount), [subtotal, shippingCost, discountAmount])

  useEffect(() => {
    let alive = true
    fetchShopAddress()
      .then(address => {
        if (!alive) return
        setForm({
          ...EMPTY,
          fullName: address?.fullName || user?.name || '',
          phone: address?.phone || user?.phone || '',
          province: address?.province || '',
          city: address?.city || '',
          address: address?.address || '',
          postalCode: address?.postalCode || '',
          note: address?.note || ''
        })
      })
      .finally(() => { if (alive) setLoadingAddress(false) })
    return () => { alive = false }
  }, [user?.name, user?.phone])

  useEffect(() => {
    document.body.classList.add('hide-tabbar')
    return () => document.body.classList.remove('hide-tabbar')
  }, [])

  const set = key => e => setForm(prev => ({ ...prev, [key]: e.target.value }))

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponBusy(true)
    setCouponError('')
    try {
      const res = await validateShopCoupon(couponCode.trim(), subtotal)
      if (res?.valid) {
        setAppliedCoupon(res)
        setCouponError('')
      }
    } catch (err) {
      setCouponError(err?.message || 'کد تخفیف معتبر نیست')
      setAppliedCoupon(null)
    } finally {
      setCouponBusy(false)
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponError('')
  }

  const handleOrderSubmission = async (paymentPayload = {}) => {
    setBusy(true)
    setError('')
    try {
      const orderLines = activeItems.map(it => ({
        productId: it.productId,
        offerId: it.offerId,
        qty: it.qty,
        variant: it.variant || ''
      }))

      const { order } = await createShopOrder({
        items: orderLines,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
        payment: {
          method: paymentMethod,
          status: paymentMethod === 'online' ? 'paid' : 'unpaid',
          ...paymentPayload
        },
        shipping: {
          ...form,
          phone: latin(form.phone).replace(/\D/g, ''),
          postalCode: latin(form.postalCode).replace(/\D/g, '')
        },
        saveAddress
      })

      setPlacedOrder(order)
      setGatewayOpen(false)
      toast?.('سفارش شما با موفقیت ثبت شد', 'success')
      onSuccess?.(order)
    } catch (err) {
      setError(err?.message || 'ثبت سفارش ناموفق بود؛ دوباره تلاش کنید')
    } finally {
      setBusy(false)
    }
  }

  const submit = async e => {
    e.preventDefault()
    const problem = validate(form)
    if (problem) {
      setError(problem)
      return
    }

    if (paymentMethod === 'online') {
      setGatewayOpen(true)
    } else {
      await handleOrderSubmission({
        note: 'تسویه به صورت کارت‌به‌کارت پس از هماهنگی'
      })
    }
  }

  const simulateGatewaySuccess = async () => {
    setGatewaySimulating(true)
    setTimeout(async () => {
      const ref = `SHP-${Math.floor(100000 + Math.random() * 900000)}`
      await handleOrderSubmission({
        trackingCode: ref,
        note: `پرداخت موفق از درگاه شاپرک با کد پیگیری ${ref}`
      })
      setGatewaySimulating(false)
    }, 600)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4 backdrop-blur-xs">
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-xl sm:rounded-3xl"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <IllustratedIcon name={placedOrder ? 'shopOrder' : 'shopCart'} size={29} />
            </div>
            <div>
              <h3 className="text-[13.5px] font-black text-[var(--label)]">
                {placedOrder ? 'سفارش شما ثبت شد' : 'ثبت سفارش و اطلاعات ارسال'}
              </h3>
              <p className="text-[10px] font-medium text-[var(--label-3)]">
                {placedOrder ? 'اطلاعات سفارش و کد پیگیری' : 'تکمیل نشانی تحویل و شیوه پرداخت'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[var(--label-3)] hover:bg-[var(--surface-2)]"
            aria-label="بستن"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {placedOrder ? (
          <div className="space-y-4 pt-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-center">
              <IllustratedIcon name="checkCircle" size={55} className="mx-auto mb-2 text-emerald-600 dark:text-emerald-400" />
              <div className="text-[13px] font-black text-[var(--label)]">سفارش {placedOrder.number} با موفقیت ثبت شد</div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                {paymentMethod === 'online'
                  ? 'پرداخت شما تأیید شد. فروشنده کالا را آماده و با پست پیشتاز ارسال می‌کند.'
                  : 'درخواست سفارش شما در صف بررسی فروشنده قرار گرفت. پس از بررسی و تأیید فروشنده، اطلاعات حساب بانکی جهت واریز وجه و بارگذاری فیش در صفحه پیگیری سفارش‌ها برای شما فعال خواهد شد.'}
              </p>
              <div className="mt-3 rounded-xl bg-[var(--surface)] p-2.5 text-[11px] font-bold text-[var(--label)]">
                {paymentMethod === 'online' ? 'مبلغ پرداخت شده: ' : 'مبلغ قابل پرداخت: '}
                <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(placedOrder.total)}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { onClose?.(); nav('/shop/orders') }}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 text-[12px] font-black text-white shadow-xs"
              >
                <IllustratedIcon name="shopOrder" size={23} />
                <span>پیگیری سفارش‌ها</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 text-[12px] font-bold text-[var(--label-2)]"
              >
                بستن
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Order summary */}
            <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-3 space-y-2">
              <div className="text-[11px] font-black text-[var(--label)]">اقلام سفارش</div>
              <div className="divide-y divide-[var(--border)]">
                {activeItems.map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                      {it.image ? (
                        <img src={it.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                          <IllustratedIcon name="shopOrder" size={25} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-1 text-[11.5px] font-black text-[var(--label)]">{it.title}</div>
                      {it.variant && <div className="text-[9.5px] text-[var(--label-3)]">{it.variant}</div>}
                      <div className="text-[10px] text-[var(--label-3)]">تعداد: {toPersianDigits(it.qty)}</div>
                    </div>
                    <div className="text-end">
                      <div className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">
                        {fmtToman(it.price * it.qty)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Single item quantity adjustment if direct buy */}
              {!isMultiItem && offer && (
                <div className="flex items-center justify-between border-t border-[var(--border)] pt-2 text-[11px] font-bold">
                  <span className="text-[var(--label-2)]">تغییر تعداد:</span>
                  <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      className="text-[var(--label-2)] disabled:opacity-30"
                      disabled={qty <= 1}
                      aria-label="کاهش تعداد"
                    >
                      <Icon name="minus" size={12} />
                    </button>
                    <span className="min-w-5 text-center text-[11px] font-black text-[var(--label)]">{toPersianDigits(qty)}</span>
                    <button
                      type="button"
                      onClick={() => setQty(q => Math.min(maxQty, q + 1))}
                      className="text-[var(--label-2)] disabled:opacity-30"
                      disabled={qty >= maxQty}
                      aria-label="افزایش تعداد"
                    >
                      <Icon name="plus" size={12} />
                    </button>
                  </div>
                </div>
              )}

              {/* Coupon Code Row */}
              <div className="mt-2.5 border-t border-[var(--border)] pt-2.5">
                <div className="mb-1 text-[10.5px] font-bold text-[var(--label-2)]">کد تخفیف</div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <div className="flex items-center gap-1.5">
                      <Icon name="check" size={13} className="text-emerald-600" />
                      <span>کد {appliedCoupon.code} با موفقیت اعمال شد</span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[10px] text-rose-500 hover:underline"
                    >
                      حذف
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="کد تخفیف دارید؟"
                        className="h-8 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                        dir="ltr"
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        disabled={couponBusy || !couponCode.trim()}
                        className="rounded-xl bg-emerald-600 px-3 py-1 text-[10.5px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {couponBusy ? 'بررسی...' : 'اعمال'}
                      </button>
                    </div>
                    {couponError && (
                      <div className="mt-1 text-[9.5px] font-bold text-rose-500">
                        {couponError}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="mt-2.5 space-y-1 border-t border-[var(--border)] pt-2 text-[11px] font-bold">
                <div className="flex items-center justify-between text-[var(--label-2)]">
                  <span>جمع اقلام</span>
                  <span>{fmtToman(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                    <span>تخفیف ({appliedCoupon?.code})</span>
                    <span>-{fmtToman(discountAmount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[var(--label-3)]">
                  <span>هزینه ارسال</span>
                  <span>{shippingCost > 0 ? fmtToman(shippingCost) : 'رایگان'}</span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border)] pt-1.5 text-[12.5px] font-black text-[var(--label)]">
                  <span>مبلغ قابل پرداخت</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(total)}</span>
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="mt-3.5 space-y-2">
              <div className="text-[11px] font-black text-[var(--label)]">شیوه پرداخت</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled
                  className="relative flex flex-col items-start gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/30 p-3 text-start opacity-60 cursor-not-allowed"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--label-3)]">
                      <IllustratedIcon name="billingCard" size={19} />
                    </span>
                    <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[8.5px] font-black text-amber-600 dark:text-amber-400">
                      به‌زودی
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] font-black text-[var(--label-3)]">پرداخت اینترنتی</div>
                  <div className="text-[9px] text-[var(--label-3)]">درگاه شاپرک با کلیه کارت‌های شتاب</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('offline')}
                  className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-start transition-all ${
                    paymentMethod === 'offline'
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-xs'
                      : 'border-[var(--border)] bg-[var(--surface-2)]/40 hover:border-emerald-500/40'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
                      <IllustratedIcon name="billingCard" size={19} />
                    </span>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'offline'}
                      onChange={() => setPaymentMethod('offline')}
                      className="accent-emerald-600"
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] font-black text-[var(--label)]">
                    <Icon name="creditCard" size={12} className="text-emerald-600 dark:text-emerald-400" />
                    <span>کارت‌به‌کارت</span>
                  </div>
                  <div className="text-[9px] text-[var(--label-3)]">هماهنگی و واریز پس از تایید فروشنده</div>
                </button>
              </div>
            </div>

            {/* Address Form */}
            <form onSubmit={submit} className="mt-3.5 space-y-3">
              <div className="text-[11.5px] font-black text-[var(--label)]">آدرس تحویل سفارش</div>

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10.5px] font-bold text-[var(--label-2)]">نام و نام خانوادگی گیرنده *</label>
                  <input
                    value={form.fullName}
                    onChange={set('fullName')}
                    placeholder="مثال: علی رضایی"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10.5px] font-bold text-[var(--label-2)]">شماره موبایل *</label>
                  <input
                    value={form.phone}
                    onChange={set('phone')}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold text-[var(--label-2)]">استان *</label>
                  <select
                    value={form.province}
                    onChange={set('province')}
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
                  >
                    <option value="">انتخاب استان</option>
                    {IRAN_PROVINCES.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold text-[var(--label-2)]">شهر *</label>
                  <input
                    value={form.city}
                    onChange={set('city')}
                    placeholder="مثال: تهران"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10.5px] font-bold text-[var(--label-2)]">نشانی کامل پستی *</label>
                  <textarea
                    value={form.address}
                    onChange={set('address')}
                    rows={2}
                    placeholder="خیابان، کوچه، پلاک، واحد"
                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[11.5px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10.5px] font-bold text-[var(--label-2)]">کد پستی (۱۰ رقم) *</label>
                  <input
                    value={form.postalCode}
                    onChange={set('postalCode')}
                    placeholder="۱۲۳۴۵۶۷۸۹۰"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
                    dir="ltr"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10.5px] font-bold text-[var(--label-2)]">توضیح برای پیک (اختیاری)</label>
                  <input
                    value={form.note}
                    onChange={set('note')}
                    placeholder="مثال: تحویل عصر"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 rounded-xl bg-[var(--surface-2)] p-2.5 text-[11px] font-bold text-[var(--label-2)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={e => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>این آدرس برای خریدهای بعدی ذخیره شود</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={busy || loadingAddress}
                  className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-[12px] font-black text-white shadow-md shadow-emerald-600/25 transition-transform active:scale-[0.99] disabled:opacity-50"
                >
                  <Icon name={paymentMethod === 'online' ? 'creditCard' : 'check'} size={15} />
                  <span>
                    {busy
                      ? 'در حال ثبت...'
                      : paymentMethod === 'online'
                      ? `پرداخت آنلاین ${fmtToman(total)}`
                      : `ثبت سفارش ${fmtToman(total)}`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 text-[12px] font-bold text-[var(--label-2)]"
                >
                  انصراف
                </button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Simulated Online Payment Gateway Modal */}
      {gatewayOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" dir="rtl">
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl text-center space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-[12px]">
                  ش
                </span>
                <div className="text-start">
                  <div className="text-[12px] font-black text-[var(--label)]">درگاه پرداخت اینترنتی شاپرک</div>
                  <div className="text-[9.5px] text-[var(--label-3)]">محیط آزمایشی امن شتاب</div>
                </div>
              </div>
              <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[9.5px] font-black text-emerald-600">
                شاپرک ۲
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--surface-2)] p-3 text-start space-y-1.5">
              <div className="flex justify-between text-[11px] text-[var(--label-2)]">
                <span>پذیرنده:</span>
                <span className="font-bold text-[var(--label)]">فروشگاه بیوپاد (ورزشی و مکمل)</span>
              </div>
              <div className="flex justify-between text-[11px] text-[var(--label-2)]">
                <span>مبلغ تراکنش:</span>
                <span className="text-[13px] font-black text-emerald-600 dark:text-emerald-400">{fmtToman(total)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-[var(--label-2)]">
                <span>شماره کارت شتاب:</span>
                <span className="font-mono font-bold text-[var(--label)]" dir="ltr">۶۰۳۷-۹۹**-****-۵۴۲۱</span>
              </div>
            </div>

            <p className="text-[10px] text-[var(--label-3)] leading-relaxed">
              این یک شبیه‌ساز پرداخت آنلاین است. با کلیک روی دکمه زیر، پرداخت شما با موفقیت شبیه‌سازی و سفارش نهایی می‌شود.
            </p>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={simulateGatewaySuccess}
                disabled={gatewaySimulating}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 text-[12px] font-black text-white shadow-md shadow-emerald-600/25 active:scale-98 disabled:opacity-50"
              >
                <Icon name="check" size={15} />
                <span>{gatewaySimulating ? 'در حال تایید پرداخت...' : 'تایید و پرداخت موفق'}</span>
              </button>
              <button
                type="button"
                onClick={() => setGatewayOpen(false)}
                disabled={gatewaySimulating}
                className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 text-[12px] font-bold text-[var(--label-2)]"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
