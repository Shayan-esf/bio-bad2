import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fieldClass } from './challenge-package-form-helpers.js'

export default function ChallengeFaqSection({ faqs, addFaq, removeFaq, updateFaq }) {
  return (
    <div className="space-y-2.5 border-t border-[var(--border)] pt-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="block text-[11px] font-black text-[var(--label)]">سوالات متداول اختصاصی چالش</span>
          <span className="block text-[10px] font-medium text-[var(--label-3)]">
            پاسخ به سوالات رایج درباره آسیب‌ها، پشتیبانی یا جایگزینی حرکات
          </span>
        </div>
        <button
          type="button"
          onClick={addFaq}
          disabled={faqs.length >= 8}
          className="flex shrink-0 items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 py-1.5 text-[10.5px] font-black text-amber-600 disabled:opacity-50 dark:text-amber-300"
        >
          <Icon name="plus" size={12} />
          <span>افزودن پرسش</span>
        </button>
      </div>

      {faqs.length > 0 && (
        <div className="space-y-2">
          {faqs.map((faq, index) => (
            <div key={index} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-black text-[var(--label-2)]">
                  پرسش {toPersianDigits(index + 1)}
                </span>
                <button
                  type="button"
                  onClick={() => removeFaq(index)}
                  aria-label="حذف پرسش"
                  className="p-1 text-[var(--label-3)] hover:text-rose-500"
                >
                  <Icon name="xmark" size={12} />
                </button>
              </div>
              <input
                type="text"
                value={faq.q}
                maxLength={180}
                onChange={e => updateFaq(index, { q: e.target.value })}
                placeholder="سوال شاگرد (مثال: آیا با زانودرد خفیف می‌توانم شرکت کنم؟)"
                className={fieldClass}
              />
              <textarea
                rows={2}
                maxLength={500}
                value={faq.a}
                onChange={e => updateFaq(index, { a: e.target.value })}
                placeholder="پاسخ شفاف و کوتاه مربی..."
                className={`${fieldClass} resize-y leading-relaxed`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
