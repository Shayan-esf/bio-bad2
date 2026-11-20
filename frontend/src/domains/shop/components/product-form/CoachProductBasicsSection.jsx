import React from 'react'
import FormSection from './FormSection.jsx'
import TagPicker from './TagPicker.jsx'

const inputCls =
  'mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500'
const smallInputCls =
  'mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500'
const labelCls = 'block text-[10.5px] font-bold text-[var(--label-2)]'

// Title/brand/category/tags — the identity of a product and the admin-owned taxonomy it points at.
export default function CoachProductBasicsSection({ form, patch, categories = [], tags = [] }) {
  return (
    <FormSection icon="package" title="اطلاعات پایه">
      <label className={labelCls}>
        نام محصول *
        <input
          value={form.title}
          onChange={e => patch('title', e.target.value)}
          placeholder="مثال: کمربند بدنسازی چرمی"
          className={inputCls}
        />
      </label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className={labelCls}>
          برند / تولیدکننده
          <input
            value={form.brand}
            onChange={e => patch('brand', e.target.value)}
            placeholder="نام برند"
            className={smallInputCls}
          />
        </label>
        <label className={labelCls}>
          نام لاتین
          <input
            dir="ltr"
            value={form.titleEn}
            onChange={e => patch('titleEn', e.target.value)}
            placeholder="Gold Standard 100% Whey"
            className={smallInputCls}
          />
        </label>
      </div>
      <label className={labelCls}>
        دسته‌بندی *
        <select
          value={form.category}
          onChange={e => patch('category', e.target.value)}
          className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
        >
          {categories.map(item => (
            <option key={item.id} value={item.id}>{item.label}</option>
          ))}
        </select>
      </label>
      <div>
        <span className={labelCls}>برچسب‌ها</span>
        <p className="mb-1.5 mt-0.5 text-[9.5px] font-medium text-[var(--label-3)]">
          برچسب‌ها را مدیر در تنظیمات فروشگاه تعریف می‌کند و در فیلتر فروشگاه استفاده می‌شوند.
        </p>
        <TagPicker options={tags} value={form.tags} onChange={value => patch('tags', value)} />
      </div>
    </FormSection>
  )
}
