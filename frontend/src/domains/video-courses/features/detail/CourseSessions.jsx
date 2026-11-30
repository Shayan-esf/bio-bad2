import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration } from '../../lib/format.js'
import { BRAND_BLUE } from '../../lib/brand.js'
import {
  sessionKind, KIND_LABEL, KIND_ICON, groupSessions, groupDuration, chapterLabel, isOpenable,
} from '../../lib/sessions.js'

function SessionRow({ session, index, accent, onPlay, onLocked, openId, setOpenId }) {
  const kind = sessionKind(session)
  const openable = isOpenable(session)
  const expanded = openId === session.id
  const preview = session.isPreview && !session.locked

  return (
    <li
      className={`overflow-hidden rounded-xl border transition-colors ${
        preview ? 'border-emerald-500/30 bg-emerald-500/6' : 'border-[var(--border)] bg-[var(--surface-2)]'
      }`}
    >
      <div className="flex items-center gap-2 p-2.5">
        <button
          type="button"
          onClick={() => (session.locked ? onLocked?.() : openable ? onPlay?.(session) : undefined)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
        >
          <span
            className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
              session.locked ? 'bg-[var(--surface-3)] text-[var(--label-3)]' : 'text-white'
            }`}
            style={session.locked ? undefined : { backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
          >
            <Icon name={session.locked ? 'lock' : KIND_ICON[kind]} size={14} />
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
            <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9.5px] font-bold text-[var(--label-3)]">
              <span>جلسه {toPersianDigits(index + 1)}</span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[8.5px] font-black"
                style={session.locked
                  ? { backgroundColor: 'var(--surface-3)', color: 'var(--label-3)' }
                  : { backgroundColor: `${accent}14`, color: accent }}
              >
                {KIND_LABEL[kind]}
              </span>
              {Number(session.durationSec) > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="clock" size={10} />
                  {formatDuration(session.durationSec)}
                </span>
              )}
              {(session.hasAttachment || session.attachmentUrl) && (
                <span className="inline-flex items-center gap-0.5 text-blue-500 font-bold">
                  <Icon name="fileText" size={10} />
                  <span>فایل ضمیمه</span>
                </span>
              )}
              {session.locked && <span className="text-[var(--label-2)]">عدم دسترسی</span>}
            </span>
          </span>
        </button>

        {(session.description || session.attachmentUrl) && (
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

      {expanded && (session.description || session.attachmentUrl) && (
        <div className="border-t border-[var(--border)] px-3 py-2.5 space-y-2">
          {session.description && (
            <p className="m-0 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
              {session.description}
            </p>
          )}
          {session.attachmentUrl && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-3)] p-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Icon name="fileText" size={12} className="text-blue-500 shrink-0" />
                <span className="truncate text-[10.5px] font-bold text-[var(--label)]">
                  {session.attachmentTitle || 'فایل ضمیمه'}
                </span>
              </div>
              <a
                href={publicMediaUrl(session.attachmentUrl)}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="flex shrink-0 items-center gap-1 rounded-md bg-blue-500 px-2 py-1 text-[9.5px] font-black text-white"
              >
                <Icon name="download" size={10} />
                <span>دانلود</span>
              </a>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export default function CourseSessions({ sessions = [], onPlay, onLocked, accent = BRAND_BLUE }) {
  const reduce = useReducedMotion()
  const [openId, setOpenId] = useState('')
  const [collapsed, setCollapsed] = useState(() => new Set())
  const previewCount = sessions.filter(s => s.isPreview && !s.locked).length
  const groups = groupSessions(sessions)
  const hasChapters = groups.some(g => g.title)
  const indexOf = new Map(sessions.map((s, i) => [s.id, i]))
  const rowProps = { accent, onPlay, onLocked, openId, setOpenId }

  const toggleChapter = title => setCollapsed(prev => {
    const next = new Set(prev)
    if (next.has(title)) next.delete(title)
    else next.add(title)
    return next
  })

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] p-4">
        <h2 className="m-0 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${accent}1f`, color: accent }}>
            <Icon name="layers" size={14} />
          </span>
          <span>جلسات دوره</span>
        </h2>
        <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black text-white" style={{ backgroundColor: accent }}>
          {toPersianDigits(sessions.length)} جلسه
        </span>
      </div>

      {sessions.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[10.5px] font-bold text-[var(--label-3)]">
          جلسه‌ای برای این دوره ثبت نشده است.
        </p>
      ) : !hasChapters ? (
        <ol className="m-0 list-none space-y-2 p-3">
          {sessions.map((session, index) => (
            <SessionRow key={session.id || index} session={session} index={index} {...rowProps} />
          ))}
        </ol>
      ) : (
        <div className="space-y-2 p-3">
          {groups.map((group, gi) => {
            const open = !collapsed.has(group.title)
            const dur = groupDuration(group.sessions)
            return (
              <div key={group.title || `g_${gi}`} className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
                <button
                  type="button"
                  onClick={() => toggleChapter(group.title)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-2.5 p-3 text-start"
                >
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-black text-white"
                    style={{ backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
                  >
                    {toPersianDigits(gi + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-black text-[var(--label)]">{group.title || 'سایر جلسات'}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
                      {group.title && <span>{chapterLabel(gi)}</span>}
                      {group.title && <span aria-hidden="true">·</span>}
                      <span>{toPersianDigits(group.sessions.length)} جلسه</span>
                      {dur > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Icon name="clock" size={10} />
                            {formatDuration(dur)}
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                  <Icon name="chevronDown" size={14} className={`shrink-0 text-[var(--label-3)] transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      key="body"
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduce ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.25, ease: [0.32, 0.72, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <ol className="m-0 list-none space-y-2 border-t border-[var(--border)] p-2.5">
                        {group.sessions.map(session => (
                          <SessionRow key={session.id} session={session} index={indexOf.get(session.id) ?? 0} {...rowProps} />
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      )}

      {previewCount > 0 && (
        <p className="m-0 flex items-center gap-1.5 border-t border-[var(--border)] px-4 py-2.5 text-[10px] font-bold text-[var(--label-3)]">
          <Icon name="gift" size={12} className="shrink-0 text-emerald-500" />
          <span>{toPersianDigits(previewCount)} جلسه پیش‌نمایش رایگان؛ قبل از خرید تماشا کن.</span>
        </p>
      )}
    </section>
  )
}
