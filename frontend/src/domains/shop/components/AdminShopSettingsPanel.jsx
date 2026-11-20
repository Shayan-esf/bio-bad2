import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { categoryOptionsFor, tagOptionsFor } from '../lib/shop-settings.js'
import OptionListEditor from './product-form/OptionListEditor.jsx'

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold text-[var(--label-2)]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[9.5px] font-medium text-[var(--label-3)]">{hint}</span>}
    </label>
  )
}

const inputClass =
  'mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500'

// The storefront's global knobs: platform commission, shipping defaults, the low-stock line and
// the category + tag taxonomy the product forms offer. One form, one save — nothing applies until
// saved, so a half-typed category never reaches a coach mid-edit.
export default function AdminShopSettingsPanel({ settings, saving = false, onSave }) {
  const [form, setForm] = useState(settings)
  const [categories, setCategories] = useState(() => categoryOptionsFor(settings))
  const [tags, setTags] = useState(() => tagOptionsFor(settings))

  useEffect(() => {
    setForm(settings)
    setCategories(categoryOptionsFor(settings))
    setTags(tagOptionsFor(settings))
  }, [settings])

  const patch = (key, value) => setForm(prev => ({ ...prev, [key]: value }))
  const patchBank = (key, value) => setForm(prev => ({
    ...prev,
    bankInfo: { ...(prev?.bankInfo || {}), [key]: value }
  }))

  const submit = e => {
    e.preventDefault()
    onSave({
      commissionPct: Math.min(100, Math.max(0, Number(form.commissionPct) || 0)),
      defaultShippingCost: Math.max(0, Number(form.defaultShippingCost) || 0),
      freeShippingThreshold: Math.max(0, Number(form.freeShippingThreshold) || 0),
      lowStockThreshold: Math.max(0, Number(form.lowStockThreshold) || 0),
      defaultDeliveryDays: String(form.defaultDeliveryDays || '').trim(),
      supportNote: String(form.supportNote || '').trim(),
      categories,
      tags,
      bankInfo: {
        cardNumber: String(form.bankInfo?.cardNumber || '').trim(),
        cardHolder: String(form.bankInfo?.cardHolder || '').trim(),
        iban: String(form.bankInfo?.iban || '').trim(),
        bankName: String(form.bankInfo?.bankName || '').trim()
      }
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
          <Icon name="creditCard" size={14} className="text-[var(--label-3)]" />
          <span>کمیسیون و تسویه</span>
        </div>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <Field label="کمیسیون بیوپاد از فروش مربیان (%)" hint="سهم بیوپاد از هر سفارش تحویل‌شده مربی؛ مابقی به مربی می‌رسد.">
            <input
              type="number" min="0" max="100" dir="ltr"
              value={form.commissionPct}
              onChange={e => patch('commissionPct', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="یادداشت تسویه و پشتیبانی فروشگاه" hint="برای مربیان و خریداران در صفحه سفارش نمایش داده می‌شود.">
            <input
              type="text"
              value={form.supportNote}
              onChange={e => patch('supportNote', e.target.value)}
              placeholder="مثال: تسویه هفتگی، تماس با پشتیبانی ۰۲۱..."
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
          <Icon name="creditCard" size={14} className="text-emerald-600 dark:text-emerald-400" />
          <span>اطلاعات حساب بانکی پلتفرم (کارت‌به‌کارت فروش مستقیم)</span>
        </div>
        <p className="mt-1 text-[10px] font-medium text-[var(--label-3)]">
          هنگام تأیید سفارش‌های فروش مستقیم بیوپاد، این مشخصات جهت واریز وجه و بارگذاری فیش به خریدار نمایش داده می‌شود.
        </p>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <Field label="نام بانک">
            <input
              type="text"
              value={form.bankInfo?.bankName || ''}
              onChange={e => patchBank('bankName', e.target.value)}
              placeholder="مثال: بانک ملت / سامان"
              className={inputClass}
            />
          </Field>
          <Field label="نام صاحب حساب">
            <input
              type="text"
              value={form.bankInfo?.cardHolder || ''}
              onChange={e => patchBank('cardHolder', e.target.value)}
              placeholder="مثال: شرکت بیوپاد سلامت"
              className={inputClass}
            />
          </Field>
          <Field label="شماره کارت ۱۶ رقمی" hint="فقط ارقام بدون فاصله یا خط تیره">
            <input
              type="text"
              dir="ltr"
              maxLength={19}
              value={form.bankInfo?.cardNumber || ''}
              onChange={e => patchBank('cardNumber', e.target.value)}
              placeholder="۶۰۳۷۹۹..."
              className={inputClass}
            />
          </Field>
          <Field label="شماره شبا (اختیاری)" hint="همراه با IR">
            <input
              type="text"
              dir="ltr"
              maxLength={30}
              value={form.bankInfo?.iban || ''}
              onChange={e => patchBank('iban', e.target.value)}
              placeholder="IR..."
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
          <Icon name="navigation" size={14} className="text-[var(--label-3)]" />
          <span>ارسال و موجودی</span>
        </div>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <Field label="هزینه ارسال پیش‌فرض (تومان)" hint="مقدار اولیه فیلد هزینه ارسال هنگام ثبت کالای جدید.">
            <input
              type="number" min="0" dir="ltr"
              value={form.defaultShippingCost}
              onChange={e => patch('defaultShippingCost', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="آستانه ارسال رایگان (تومان)" hint="۰ یعنی غیرفعال؛ بالاتر از این مبلغ، ارسال رایگان می‌شود.">
            <input
              type="number" min="0" dir="ltr"
              value={form.freeShippingThreshold}
              onChange={e => patch('freeShippingThreshold', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="آستانه کم‌موجودی (عدد)" hint="کالاهایی با موجودی کمتر یا برابر این عدد «کم‌موجود» علامت می‌خورند.">
            <input
              type="number" min="0" dir="ltr"
              value={form.lowStockThreshold}
              onChange={e => patch('lowStockThreshold', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="زمان ارسال پیش‌فرض">
            <input
              type="text"
              value={form.defaultDeliveryDays}
              onChange={e => patch('defaultDeliveryDays', e.target.value)}
              placeholder="۱ تا ۳ روز کاری"
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
          <Icon name="tag" size={14} className="text-[var(--label-3)]" />
          <span>دسته‌بندی کالاها</span>
        </div>
        <p className="mt-1 text-[10px] font-medium text-[var(--label-3)]">
          این فهرست در فرم افزودن کالای مربی و مدیر به‌عنوان دسته‌بندی نمایش داده می‌شود. اگر فهرست را خالی بگذارید، دسته‌های پیش‌فرض استفاده می‌شوند.
        </p>
        <div className="mt-2.5">
          <OptionListEditor
            items={categories}
            onChange={setCategories}
            idPlaceholder="vitamins"
            labelPlaceholder="ویتامین‌ها"
            emptyHint="هنوز دسته‌بندی سفارشی اضافه نشده است."
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
          <Icon name="sparkles" size={14} className="text-[var(--label-3)]" />
          <span>برچسب‌های کالا</span>
        </div>
        <p className="mt-1 text-[10px] font-medium text-[var(--label-3)]">
          مربی فقط از میان همین برچسب‌ها انتخاب می‌کند؛ برچسب برای فیلتر فروشگاه و دسته‌بندی سریع کالاها به کار می‌رود.
        </p>
        <div className="mt-2.5">
          <OptionListEditor
            items={tags}
            onChange={setTags}
            idPlaceholder="high-protein"
            labelPlaceholder="پروتئین بالا"
            emptyHint="هنوز برچسبی اضافه نشده است؛ اولین برچسب را از پایین اضافه کنید."
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-[11.5px] font-black text-white shadow-xs disabled:opacity-50"
        >
          <Icon name="checkCircle" size={14} />
          <span>{saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات فروشگاه'}</span>
        </button>
      </div>
    </form>
  )
}
