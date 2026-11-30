import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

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

export default function CourseAttachments({ attachments = [], accent = '#3b82f6', onLocked }) {
  if (!Array.isArray(attachments) || attachments.length === 0) return null

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="m-0 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
          <Icon name="fileText" size={14} style={{ color: accent }} />
          <span>فایل‌ها و مستندات دوره</span>
        </h2>
        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-extrabold text-[var(--label-2)]">
          {toPersianDigits(attachments.length)} فایل دانلودی
        </span>
      </div>

      <ul className="m-0 list-none space-y-2 p-0">
        {attachments.map(att => {
          const icon = TYPE_ICONS[att.type] || 'fileText'
          const typeLabel = TYPE_LABELS[att.type] || 'فایل'
          const locked = !!att.locked

          return (
            <li
              key={att.id || att.title}
              className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 transition-colors ${
                att.isPreview && !locked
                  ? 'border-emerald-500/30 bg-emerald-500/6'
                  : 'border-[var(--border)] bg-[var(--surface-2)]'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    locked ? 'bg-[var(--surface-3)] text-[var(--label-3)]' : 'text-white'
                  }`}
                  style={locked ? undefined : { backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
                >
                  <Icon name={locked ? 'lock' : icon} size={15} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[11.5px] font-black text-[var(--label)]">
                      {att.title}
                    </span>
                    <span className="shrink-0 rounded-md bg-[var(--surface-3)] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[var(--label-2)]">
                      {typeLabel}
                    </span>
                    {att.isPreview && !locked && (
                      <span className="shrink-0 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400">
                        دانلود رایگان
                      </span>
                    )}
                  </div>
                  {att.description && (
                    <p className="m-0 mt-0.5 line-clamp-1 text-[10px] font-medium text-[var(--label-3)]">
                      {att.description}
                    </p>
                  )}
                </div>
              </div>

              {locked ? (
                <button
                  type="button"
                  onClick={onLocked}
                  className="flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[10px] font-extrabold text-[var(--label-2)] active:scale-[0.98]"
                >
                  <Icon name="lock" size={11} />
                  <span>قفل دوره</span>
                </button>
              ) : (
                <a
                  href={publicMediaUrl(att.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold text-white shadow-2xs active:scale-[0.98]"
                  style={{ backgroundColor: accent }}
                >
                  <Icon name="download" size={11} />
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
