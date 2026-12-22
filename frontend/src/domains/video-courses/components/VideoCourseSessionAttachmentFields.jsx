import Icon from '@shared/ui/Icon.jsx'
import { inputClass } from './video-course-form-helpers.js'

export default function VideoCourseSessionAttachmentFields({ session, onUpdate }) {
  return (
    <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
        <Icon name="fileText" size={13} className="text-[var(--brand-blue)]" />
        <span>فایل تکمیلی اختصاصی این جلسه (اختیاری)</span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_136px]">
        <input
          value={session.attachmentTitle || ''}
          onChange={event => onUpdate({ attachmentTitle: event.target.value })}
          className={inputClass}
          maxLength={160}
          placeholder="عنوان فایل این جلسه (مثال: برگه تمرین جلسه.pdf)"
        />
        <select
          value={session.attachmentType || 'pdf'}
          onChange={event => onUpdate({ attachmentType: event.target.value })}
          className={inputClass}
        >
          <option value="pdf">PDF (جزوه)</option>
          <option value="doc">Word / سند</option>
          <option value="zip">ZIP (فشرده)</option>
          <option value="audio">فایل صوتی</option>
          <option value="link">لینک خارجی</option>
        </select>
      </div>
      <input
        value={session.attachmentUrl || ''}
        onChange={event => onUpdate({ attachmentUrl: event.target.value })}
        className={inputClass}
        maxLength={500}
        placeholder="لینک دانلود فایل این جلسه (https://...)"
        dir="ltr"
      />
    </div>
  )
}
