import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BRAND_BLUE } from '../../lib/brand.js'

const TYPE_ICONS = {
  pdf: 'fileText',
  doc: 'fileText',
  zip: 'folder',
  audio: 'volume',
  link: 'link',
}

const TYPE_LABELS = {
  pdf: 'PDF',
  doc: 'Word',
  zip: 'ZIP',
  audio: 'صوتی',
  link: 'لینک',
}

export default function CourseAttachments({ attachments = [], accent = BRAND_BLUE, onLocked }) {
  if (!Array.isArray(attachments) || attachments.length === 0) return null

  return (
    <section
      id="course-attachments"
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]"
    >
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
            style={{ backgroundColor: `${accent}18`, color: accent }}
          >
            <Icon name="fileText" size={18} />
          </span>
          <div>
            <h2 className="m-0 text-[16px] font-black text-[var(--label)]">فایل‌ها و مستندات دوره</h2>
            <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
              جزوه‌ها و منابع تمرینی قابل دانلود
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[var(--surface-3)] px-2.5 py-1 text-[10.5px] font-extrabold text-[var(--label-2)]">
          {toPersianDigits(attachments.length)} فایل دانلودی
        </span>
      </div>

      <ul className="m-0 list-none space-y-2.5 p-0">
        {attachments.map(att => {
          const icon = TYPE_ICONS[att.type] || 'fileText'
          const typeLabel = TYPE_LABELS[att.type] || 'فایل'
          const locked = !!att.locked

          return (
            <li
              key={att.id || att.title}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                att.isPreview && !locked
                  ? 'border-emerald-500/25 bg-[#eaf9f1]/45 dark:bg-emerald-500/10'
                  : 'border-[var(--border)] bg-[var(--surface-2)]'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-[14px] ${
                    locked ? 'bg-[var(--surface-3)] text-[var(--label-3)]' : 'text-white'
                  }`}
                  style={locked ? undefined : { backgroundColor: accent }}
                >
                  <Icon name={locked ? 'lock' : icon} size={16} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-[13px] font-black text-[var(--label)]">{att.title}</span>
                    <span className="shrink-0 rounded-md bg-[var(--surface-3)] px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase text-[var(--label-2)]">
                      {typeLabel}
                    </span>
                    {att.isPreview && !locked && (
                      <span className="shrink-0 rounded-full bg-[#eaf9f1] px-2 py-0.5 text-[9.5px] font-black text-[#15803d]">
                        دانلود رایگان
                      </span>
                    )}
                  </div>
                  {att.description && (
                    <p className="m-0 mt-0.5 line-clamp-2 text-[11.5px] font-medium text-[var(--label-2)]">
                      {att.description}
                    </p>
                  )}
                </div>
              </div>

              {locked ? (
                <button
                  type="button"
                  onClick={onLocked}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--label-2)] transition-transform active:scale-95"
                >
                  <Icon name="lock" size={12} />
                  <span>قفل دوره</span>
                </button>
              ) : (
                <a
                  href={publicMediaUrl(att.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#0a090a] px-3.5 py-1.5 text-[11px] font-black text-white transition-transform active:scale-95 dark:bg-white dark:text-[#0a090a]"
                >
                  <Icon name="download" size={12} />
                  <span>دانلود</span>
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
