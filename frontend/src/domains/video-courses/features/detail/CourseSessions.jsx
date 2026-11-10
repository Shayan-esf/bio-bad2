import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration } from '../../lib/format.js'

export default function CourseSessions({ sessions = [], onPlay, onLocked }) {
  const [openId, setOpenId] = useState('')

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="m-0 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
          <Icon name="layers" size={14} className="text-[var(--purple)]" />
          <span>جلسات دوره</span>
        </h2>
        <span className="whitespace-nowrap text-[10px] font-bold text-[var(--label-3)]">{toPersianDigits(sessions.length)} جلسه</span>
      </div>

      {sessions.length === 0 ? (
        <p className="m-0 rounded-xl bg-[var(--surface-2)] px-3 py-3 text-[10.5px] font-bold text-[var(--label-3)]">
          جلسه‌ای برای این دوره ثبت نشده است.
        </p>
      ) : (
        <ol className="m-0 list-none space-y-2 p-0">
          {sessions.map((session, index) => {
            const playable = !session.locked && !!session.videoUrl
            const expanded = openId === session.id
            return (
              <li
                key={session.id || index}
                className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-2 p-2.5">
                  <button
                    type="button"
                    onClick={() => (session.locked ? onLocked?.() : playable ? onPlay?.(session) : undefined)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[11px] font-black ${
                        session.locked
                          ? 'bg-[var(--surface-3)] text-[var(--label-3)]'
                          : 'bg-[var(--purple)]/12 text-[var(--purple)]'
                      }`}
                    >
                      {session.locked ? <Icon name="lock" size={13} /> : <Icon name="play" size={13} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[11.5px] font-black text-[var(--label)]">{session.title}</span>
                        {session.isPreview && (
                          <span className="shrink-0 rounded-full bg-emerald-500/12 px-1.5 py-0.5 text-[8.5px] font-black text-emerald-700 dark:text-emerald-400">
                            پیش‌نمایش رایگان
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-[9.5px] font-bold text-[var(--label-3)]">
                        <span>جلسه {toPersianDigits(index + 1)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDuration(session.durationSec)}</span>
                        {session.locked && <span className="text-[var(--label-2)]">عدم دسترسی</span>}
                      </span>
                    </span>
                  </button>

                  {session.description && (
                    <button
                      type="button"
                      onClick={() => setOpenId(expanded ? '' : session.id)}
                      aria-expanded={expanded}
                      aria-label={expanded ? 'بستن توضیح جلسه' : 'نمایش توضیح جلسه'}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[var(--label-3)]"
                    >
                      <Icon name="chevronDown" size={13} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>

                {expanded && session.description && (
                  <p className="m-0 border-t border-[var(--border)] px-3 py-2.5 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
                    {session.description}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
