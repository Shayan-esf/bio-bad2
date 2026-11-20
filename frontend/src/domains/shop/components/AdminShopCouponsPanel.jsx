import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '../lib/format.js'
import { fetchShopCoupons, createShopCoupon, deleteShopCoupon } from '../lib/shop-api.js'

export default function AdminShopCouponsPanel() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Form state
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState('percent')
  const [discountValue, setDiscountValue] = useState('')
  const [minOrderAmount, setMinOrderAmount] = useState('')
  const [maxDiscount, setMaxDiscount] = useState('')
  const [usageLimit, setUsageLimit] = useState('')

  const load = async () => {
    try {
      setLoading(true)
      setError('')
      const list = await fetchShopCoupons()
      setCoupons(list)
    } catch (err) {
      setError(err.message || 'خطا در بارگذاری کدهای تخفیف')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!code.trim()) return
    try {
      setBusy(true)
      setError('')
      setSuccessMsg('')
      const created = await createShopCoupon({
        code: code.trim(),
        discountType,
        discountValue: Number(discountValue) || 0,
        minOrderAmount: Number(minOrderAmount) || 0,
        maxDiscount: Number(maxDiscount) || 0,
        usageLimit: Number(usageLimit) || 0,
        active: true
      })
      setCoupons(prev => {
        const idx = prev.findIndex(c => c.code.toUpperCase() === created.code.toUpperCase())
        if (idx >= 0) {
          const next = [...prev]
          next[idx] = created
          return next
        }
        return [created, ...prev]
      })
      setCode('')
      setDiscountValue('')
      setMinOrderAmount('')
      setMaxDiscount('')
      setUsageLimit('')
      setSuccessMsg('کد تخفیف با موفقیت ثبت شد')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setError(err.message || 'خطا در ثبت کد تخفیف')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async couponCode => {
    if (!window.confirm(`آیا از حذف کد تخفیف ${couponCode} اطمینان دارید؟`)) return
    try {
      setBusy(true)
      await deleteShopCoupon(couponCode)
      setCoupons(prev => prev.filter(c => c.code.toUpperCase() !== couponCode.toUpperCase()))
    } catch (err) {
      setError(err.message || 'خطا در حذف کد تخفیف')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Creation Card */}
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <Icon name="tag" size={16} />
          </div>
          <div>
            <h3 className="text-[13.5px] font-black text-[var(--label)]">تعریف کد تخفیف جدید برای فروشگاه</h3>
            <p className="text-[10px] font-bold text-[var(--label-3)]">
              این کدها مستقیماً در سبد خرید و چک‌اوت سفارش‌های فروشگاه اعمال می‌شوند.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-2.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)]">کد تخفیف (لاتین)</label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                placeholder="مثلاً SUMMER20"
                className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-mono font-black text-[var(--label)] outline-hidden focus:border-purple-500"
                dir="ltr"
                required
              />
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)]">نوع تخفیف</label>
              <select
                value={discountType}
                onChange={e => setDiscountType(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              >
                <option value="percent">درصدی (٪)</option>
                <option value="fixed">مبلغ ثابت (تومان)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)]">
                {discountType === 'percent' ? 'درصد تخفیف' : 'مبلغ تخفیف (تومان)'}
              </label>
              <input
                type="number"
                min="1"
                max={discountType === 'percent' ? 100 : undefined}
                value={discountValue}
                onChange={e => setDiscountValue(e.target.value)}
                placeholder={discountType === 'percent' ? 'مثلاً ۲۰' : 'مثلاً ۵۰۰۰۰'}
                className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)]">حداقل مبلغ سفارش (تومان)</label>
              <input
                type="number"
                value={minOrderAmount}
                onChange={e => setMinOrderAmount(e.target.value)}
                placeholder="۰ برای بدون شرط"
                className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>

            {discountType === 'percent' && (
              <div>
                <label className="block text-[10.5px] font-bold text-[var(--label-2)]">حداکثر سقف تخفیف (تومان)</label>
                <input
                  type="number"
                  value={maxDiscount}
                  onChange={e => setMaxDiscount(e.target.value)}
                  placeholder="۰ برای بدون سقف"
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
                />
              </div>
            )}

            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)]">حداکثر تعداد دفعات استفاده</label>
              <input
                type="number"
                value={usageLimit}
                onChange={e => setUsageLimit(e.target.value)}
                placeholder="۰ برای نامحدود"
                className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={busy}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-[11px] font-black text-white transition hover:bg-purple-700 disabled:opacity-50"
            >
              <Icon name="plus" size={15} />
              <span>ثبت کد تخفیف</span>
            </button>
          </div>
        </form>
      </div>

      {/* Coupons List */}
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs">
        <h4 className="text-[12.5px] font-black text-[var(--label)]">کدهای تخفیف تعریف‌شده</h4>
        {loading ? (
          <div className="py-8 text-center text-[11px] font-bold text-[var(--label-3)]">در حال بارگذاری...</div>
        ) : coupons.length === 0 ? (
          <div className="py-8 text-center text-[11px] font-medium text-[var(--label-3)]">
            هنوز هیچ کد تخفیفی برای فروشگاه ثبت نشده است.
          </div>
        ) : (
          <div className="mt-3 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)]">
            {coupons.map(coupon => (
              <div key={coupon.code} className="flex flex-wrap items-center justify-between gap-3 p-3 text-[11px]">
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-purple-500/10 px-2.5 py-1 font-mono text-[12px] font-black text-purple-600 dark:text-purple-400" dir="ltr">
                    {coupon.code}
                  </span>
                  <div>
                    <div className="font-bold text-[var(--label)]">
                      {coupon.discountType === 'percent'
                        ? `${toPersianDigits(coupon.discountValue)}٪ تخفیف`
                        : `${fmtToman(coupon.discountValue)} تخفیف ثابت`}
                      {coupon.maxDiscount > 0 && ` (تا سقف ${fmtToman(coupon.maxDiscount)})`}
                    </div>
                    <div className="text-[9.5px] text-[var(--label-3)]">
                      {coupon.minOrderAmount > 0
                        ? `حداقل خرید: ${fmtToman(coupon.minOrderAmount)}`
                        : 'بدون حداقل مبلغ خرید'}
                      {coupon.usageLimit > 0 && ` • دفعات مصرف: ${toPersianDigits(coupon.usageCount || 0)} از ${toPersianDigits(coupon.usageLimit)}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(coupon.code)}
                    disabled={busy}
                    className="flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 disabled:opacity-50"
                  >
                    <Icon name="trash" size={13} />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
