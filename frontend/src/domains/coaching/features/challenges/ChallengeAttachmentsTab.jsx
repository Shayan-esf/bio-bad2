import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fieldClass } from './challenge-package-form-helpers.js'

export default function ChallengeAttachmentsTab({
  attachments, addAttachment, updateAttachment, removeAttachment, handleAttachmentFile,
}) {
  return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="m-0 text-xs font-black text-[var(--label)]">فایل‌ها و مستندات ضمیمه دوره</h3>
            <p className="m-0 mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">
              جزوه PDF، اسلایدها، برنامه غذایی تکمیلی یا لینک فایل‌های دانلود اختصاصی چالش
            </p>
          </div>
          <button
            type="button"
            onClick={addAttachment}
            className="flex items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 py-1.5 text-[10.5px] font-black text-amber-600 dark:text-amber-300 active:scale-[0.98]"
          >
            <Icon name="plus" size={12} />
            <span>افزودن فایل</span>
          </button>
        </div>

        {attachments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center text-xs font-bold text-[var(--label-3)]">
            هنوز فایلی برای دانلود اضافه نشده است. با دکمه بالا می‌توانید جزوه، برنامه غذایی PDF یا لینک‌های مفید قرار دهید.
          </div>
        ) : (
          <div className="space-y-2.5">
            {attachments.map((att, index) => (
              <div key={att.id || index} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-[var(--label)]">
                    فایل {toPersianDigits(index + 1)}: {att.title || 'بدون عنوان'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    className="p-1 text-[var(--label-3)] hover:text-rose-500"
                  >
                    <Icon name="xmark" size={13} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px] gap-2">
                  <input
                    type="text"
                    value={att.title}
                    onChange={e => updateAttachment(index, { title: e.target.value })}
                    placeholder="عنوان فایل (مثال: جزوه راهنمای تغذیه.pdf)"
                    className={fieldClass}
                  />
                  <select
                    value={att.type || 'pdf'}
                    onChange={e => updateAttachment(index, { type: e.target.value })}
                    className={fieldClass}
                  >
                    <option value="pdf">PDF (جزوه)</option>
                    <option value="doc">Word / سند</option>
                    <option value="zip">ZIP (فشرده)</option>
                    <option value="link">لینک خارجی</option>
                  </select>
                </div>

                <input
                  type="url"
                  dir="ltr"
                  value={att.url}
                  onChange={e => updateAttachment(index, { url: e.target.value })}
                  placeholder="https://... لینک مستقیم دانلود فایل"
                  className={`${fieldClass} font-mono`}
                />

                <input
                  type="text"
                  value={att.description || ''}
                  onChange={e => updateAttachment(index, { description: e.target.value })}
                  placeholder="توضیح کوتاه درباره فایل (اختیاری)"
                  className={fieldClass}
                />

                <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                  <input
                    type="checkbox"
                    checked={Boolean(att.isPreview)}
                    onChange={e => updateAttachment(index, { isPreview: e.target.checked })}
                    className="h-4 w-4 rounded accent-amber-500"
                  />
                  <span>پیش‌نمایش رایگان (حتی در پکیج‌های پولی پیش از خرید قابل دانلود باشد)</span>
                </label>
              </div>
            ))}
          </div>
      )
    }
    </div>
  )
}
