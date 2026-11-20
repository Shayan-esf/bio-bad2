import React from 'react'
import FormSection from './FormSection.jsx'

// Images and the long-form description — what the buyer reads before choosing a variant.
export default function CoachProductContentSection({ form, patch }) {
  return (
    <>
      <FormSection icon="image" title="تصاویر" hint="آدرس مستقیم تصویر (https) را وارد کنید؛ تصویر اول، کاور کالاست.">
        <label className="block text-[10.5px] font-bold text-[var(--label-2)]">
          تصویر اصلی
          <input
            dir="ltr"
            value={form.mainImage}
            onChange={e => patch('mainImage', e.target.value)}
            placeholder="https://…"
            className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[11px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
        </label>
        <label className="block text-[10.5px] font-bold text-[var(--label-2)]">
          گالری (هر خط یک آدرس)
          <textarea
            dir="ltr"
            value={form.gallery}
            onChange={e => patch('gallery', e.target.value)}
            rows={2}
            placeholder={'https://…\nhttps://…'}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[10.5px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
        </label>
        {form.mainImage.trim() && (
          <div className="h-16 w-16 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
            <img
              src={form.mainImage.trim()}
              alt=""
              className="h-full w-full object-cover"
              onError={e => { e.currentTarget.style.display = 'none' }}
            />
          </div>
        )}
      </FormSection>

      <FormSection icon="pencil" title="معرفی کالا" hint="توضیح کامل محصول؛ در تب «معرفی» صفحه کالا نمایش داده می‌شود.">
        <textarea
          value={form.description}
          onChange={e => patch('description', e.target.value)}
          rows={5}
          maxLength={2000}
          placeholder="مزایا، ترکیبات، کاربرد و نکات مهم کالا را بنویسید…"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[11.5px] font-medium leading-relaxed text-[var(--label)] outline-hidden focus:border-emerald-500"
        />
        <div className="text-end text-[9px] font-medium text-[var(--label-3)]">
          {form.description.length} / ۲۰۰۰
        </div>
      </FormSection>
    </>
  )
}
