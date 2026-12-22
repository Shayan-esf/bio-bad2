import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { inputClass } from './video-course-form-helpers.js'
import { SectionHeader } from './VideoCourseFormWidgets.jsx'

export default function VideoCourseAttachmentsSection({
  attachments,
  addAttachment,
  updateAttachment,
  removeAttachment,
}) {
  return (
    <section id="vcf-attachments" className="space-y-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      <SectionHeader
        icon="fileText"
        iconBg="#e0f2fe"
        iconColor="#155dfc"
        title="فایل‌ها و مستندات ضمیمه"
        subtitle="جزوه PDF، اسلایدها، فایل تمرینی یا لینک‌های دانلودی دوره"
        badge={`${toPersianDigits(attachments.length)} فایل`}
      />

      {attachments.length === 0 ? (
        <p className="m-0 rounded-2xl bg-[var(--surface-2)] p-3.5 text-center text-[11.5px] font-bold text-[var(--label-3)]">
          هنوز فایلی برای دانلود اضافه نشده است (اختیاری).
        </p>
      ) : (
        <div className="space-y-3">
          {attachments.map((att, index) => (
            <div key={att._key} className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-[var(--surface-3)] text-[10.5px] font-black text-[var(--label-2)]">
                    {toPersianDigits(index + 1)}
                  </span>
                  <span className="text-[12px] font-extrabold text-[var(--label)]">
                    {att.title || 'فایل بدون عنوان'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(att._key)}
                  className="grid h-8 w-8 place-items-center rounded-xl text-[var(--label-3)] hover:text-rose-500"
                  title="حذف فایل"
                >
                  <Icon name="xmark" size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_136px_auto]">
                <input
                  value={att.title}
                  onChange={event => updateAttachment(att._key, { title: event.target.value })}
                  className={inputClass}
                  maxLength={160}
                  placeholder="عنوان فایل یا جزوه دوره (مثال: جزوه اصول تمرین.pdf)"
                />
                <select
                  value={att.type}
                  onChange={event => updateAttachment(att._key, { type: event.target.value })}
                  className={inputClass}
                >
                  <option value="pdf">PDF (کتابچه/جزوه)</option>
                  <option value="doc">Word / سند</option>
                  <option value="zip">ZIP (فایل فشرده)</option>
                  <option value="audio">فایل صوتی / پادکست</option>
                  <option value="link">لینک خارجی / داکیومنت</option>
                </select>
                <label className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px] font-bold text-[var(--label-2)]">
                  <input
                    type="checkbox"
                    checked={att.isPreview}
                    onChange={event => updateAttachment(att._key, { isPreview: event.target.checked })}
                    className="accent-[var(--brand-blue)]"
                  />
                  <span>دانلود رایگان (پیش‌نمایش)</span>
                </label>
              </div>

              <input
                value={att.url}
                onChange={event => updateAttachment(att._key, { url: event.target.value })}
                className={inputClass}
                maxLength={500}
                placeholder="لینک مستقیم دانلود فایل دوره (https://...)"
                dir="ltr"
              />

              <input
                value={att.description}
                onChange={event => updateAttachment(att._key, { description: event.target.value })}
                className={inputClass}
                maxLength={300}
                placeholder="توضیح کوتاه درباره این فایل (اختیاری)"
              />
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addAttachment}
        className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] transition-colors hover:border-[var(--brand-blue)] active:scale-[0.99]"
      >
        <Icon name="plus" size={14} />
        <span>افزودن فایل ضمیمه / داکیومنت</span>
      </button>
    </section>
  )
}
