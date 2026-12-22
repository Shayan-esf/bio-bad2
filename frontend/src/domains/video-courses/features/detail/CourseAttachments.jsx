import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BRAND_BLUE } from '../../lib/brand.js'

const TYPE_ICONS = {
  pdf: 'courseReading',
  doc: 'courseReading',
  zip: 'folder',
  audio: 'courseAudio',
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
    <section id="course-attachments" className="border-t border-[var(--border)] pt-6">
      <CardHeader
        title="فایل‌های دوره"
        subtitle={`${toPersianDigits(attachments.length)} فایل`}
        showSubtitle
        icon="courseReading"
        tone="blue"
        size="sm"
        showOpen={false}
      />

      <ul className="m-0 list-none divide-y divide-[var(--border)] p-0">
        {attachments.map(att => {
          const icon = TYPE_ICONS[att.type] || 'courseReading'
          const typeLabel = TYPE_LABELS[att.type] || 'فایل'
          const locked = !!att.locked

          return (
            <li
              key={att.id || att.title}
              className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
                    locked
                      ? 'bg-[var(--surface-2)] text-[var(--label-3)]'
                      : 'bg-blue-500/10 text-[var(--brand-blue)]'
                  }`}
                  style={locked ? undefined : { color: accent }}
                >
                  {locked ? <Icon name="lock" size={16} /> : <IllustratedIcon name={icon} size={26} />}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-[13.5px] font-extrabold text-[var(--label)]">{att.title}</span>
                    {att.isPreview && !locked && (
                      <span className="shrink-0 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        رایگان
                      </span>
                    )}
                  </div>
                  <p className="m-0 mt-0.5 line-clamp-1 text-[11.5px] font-medium text-[var(--label-3)]">
                    {att.description ? `${typeLabel} · ${att.description}` : typeLabel}
                  </p>
                </div>
              </div>

              {locked ? (
                <button
                  type="button"
                  onClick={onLocked}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] px-3 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-95"
                >
                  <Icon name="lock" size={12} />
                  <span>قفل</span>
                </button>
              ) : (
                <a
                  href={publicMediaUrl(att.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#0a090a] px-3.5 text-[11px] font-extrabold text-white transition-transform active:scale-95 dark:bg-white dark:text-[#0a090a]"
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
