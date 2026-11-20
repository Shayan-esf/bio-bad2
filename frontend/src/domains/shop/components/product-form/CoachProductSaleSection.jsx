import React from 'react'
import FormSection from './FormSection.jsx'
import Toggle from './Toggle.jsx'

const smallInputCls =
  'mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500'
const labelCls = 'block text-[10.5px] font-bold text-[var(--label-2)]'

export default function CoachProductSaleSection({ form, patch, isEdit = false }) {
  return (
    <>
      <FormSection icon="creditCard" title="قیمت، موجودی و ارسال">
        <div className="grid grid-cols-2 gap-2">
          <label className={labelCls}>
            قیمت فروش (تومان) *
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={e => patch('price', e.target.value)}
              className={smallInputCls}
            />
          </label>
          <label className={labelCls}>
            قیمت قبل از تخفیف
            <input
              type="number"
              min="0"
              value={form.originalPrice}
              onChange={e => patch('originalPrice', e.target.value)}
              placeholder="اختیاری"
              className={smallInputCls}
            />
          </label>
          <label className={labelCls}>
            موجودی انبار
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={e => patch('stock', e.target.value)}
              className={smallInputCls}
            />
          </label>
          <label className={labelCls}>
            هزینه ارسال (تومان)
            <input
              type="number"
              min="0"
              value={form.shippingCost}
              onChange={e => patch('shippingCost', e.target.value)}
              placeholder="۰ = رایگان"
              className={smallInputCls}
            />
          </label>
          <label className={labelCls}>
            زمان ارسال
            <input
              value={form.deliveryDays}
              onChange={e => patch('deliveryDays', e.target.value)}
              className={smallInputCls}
            />
          </label>
          <label className={labelCls}>
            شیوه ارسال
            <input
              value={form.shippingNote}
              onChange={e => patch('shippingNote', e.target.value)}
              placeholder="پست پیشتاز"
              className={smallInputCls}
            />
          </label>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className={labelCls}>
            گارانتی / تضمین
            <input
              value={form.warranty}
              onChange={e => patch('warranty', e.target.value)}
              className={smallInputCls}
            />
          </label>
          <label className={labelCls}>
            نشان ویژه
            <input
              value={form.badge}
              onChange={e => patch('badge', e.target.value)}
              placeholder="مثال: پرفروش"
              className={smallInputCls}
            />
          </label>
        </div>
      </FormSection>

      <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-3">
        <Toggle checked={form.isAvailable} onChange={value => patch('isAvailable', value)} label="موجود برای فروش" />
        {isEdit && (
          <Toggle checked={form.active} onChange={value => patch('active', value)} label="نمایش در فروشگاه" />
        )}
      </div>
    </>
  )
}
