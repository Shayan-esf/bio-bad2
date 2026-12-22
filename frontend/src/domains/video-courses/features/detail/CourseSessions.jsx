import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useMemo, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration } from '../../lib/format.js'
import { BRAND_BLUE } from '../../lib/brand.js'
import {
  sessionKind, KIND_ICON, groupSessions, groupDuration, chapterLabel, isOpenable,
} from '../../lib/sessions.js'

function SessionRow({
  session,
  index,
  accent,
  isCompleted,
  isLastWatched,
  onPlay,
  onLocked,
  openId,
  setOpenId,
  syllabusOnly,
}) {
  const kind = sessionKind(session)
  const openable = isOpenable(session)
  const expanded = openId === session.id
  const preview = session.isPreview && !session.locked
  const toggleDescription = () => setOpenId(expanded ? '' : session.id)
  const openRow = () => {
    if (syllabusOnly) toggleDescription()
    else if (session.locked) onLocked?.()
    else if (openable) onPlay?.(session)
  }

  return (
    <li
      className={`overflow-hidden border-b border-[var(--border)] transition-colors last:border-b-0 ${
        isLastWatched && !session.locked
          ? 'bg-blue-500/[0.04]'
          : ''
      }`}
    >
      <div className="flex items-center gap-2 py-3">
        <button
          type="button"
          onClick={openRow}
          aria-expanded={syllabusOnly ? expanded : undefined}
          className="group flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center gap-3 text-start"
        >
          <span
            className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl transition-all duration-200 ${
              session.locked
                ? 'bg-[var(--surface-2)] text-[var(--label-3)]'
                : isCompleted
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : isLastWatched
                    ? 'bg-[#0a090a] text-white shadow-xs dark:bg-white dark:text-[#0a090a]'
                    : 'bg-blue-500/10 text-[var(--brand-blue)] group-hover:bg-blue-500/16'
            }`}
            style={!session.locked && !isCompleted && !isLastWatched ? { color: accent } : undefined}
          >
            {session.locked || isCompleted
              ? <Icon name={session.locked ? 'lock' : 'check'} size={15} />
              : <IllustratedIcon name={KIND_ICON[kind]} size={26} />}
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-[13.5px] font-extrabold text-[var(--label)] transition-colors group-hover:text-[var(--brand-blue)]">
                {session.title}
              </span>
              {preview && (
                <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  پیش‌نمایش رایگان
                </span>
              )}
              {isLastWatched && !session.locked && !isCompleted && (
                <span className="shrink-0 rounded-full bg-blue-500/12 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                  ادامه از اینجا
                </span>
              )}
            </span>

            <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-semibold tabular-nums text-[var(--label-3)]">
              <span>جلسه {toPersianDigits(index + 1)}</span>
              {Number(session.durationSec) > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="clock" size={11} />
                  {formatDuration(session.durationSec)}
                </span>
              )}
              {(session.hasText || String(session.textContent || '').trim()) && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="fileText" size={11} />
                  <span>متن آموزشی</span>
                </span>
              )}
              {(session.hasAttachment || session.attachmentUrl) && (
                <span className="inline-flex items-center gap-1 text-[var(--brand-blue)]">
                  <Icon name="fileText" size={11} />
                  <span>فایل ضمیمه</span>
                </span>
              )}
            </span>
          </span>
        </button>

        {syllabusOnly ? (
          <Icon name="chevronDown" size={13} className={`shrink-0 text-[var(--label-2)] transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
        ) : (session.description || session.attachmentUrl) ? (
          <button
            type="button"
            onClick={toggleDescription}
            aria-expanded={expanded}
            aria-label={expanded ? 'بستن توضیح جلسه' : 'نمایش توضیح جلسه'}
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
          >
            <Icon name="chevronDown" size={13} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
          </button>
        ) : !session.locked && openable ? (
          <button
            type="button"
            onClick={() => onPlay?.(session)}
            aria-label={`${kind === 'text' ? 'مطالعه' : 'پخش'} ${session.title}`}
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
          >
            <Icon name="chevronLeft" size={13} />
          </button>
        ) : null}
      </div>

      {expanded && (session.description || session.attachmentUrl) && (
        <div className="mb-2 space-y-2.5 rounded-2xl bg-[var(--surface-2)]/75 px-3.5 py-3">
          {session.description && (
            <p className="m-0 text-[12px] font-medium leading-6 text-[var(--label-2)] [text-wrap:pretty]">
              {session.description}
            </p>
          )}
          {session.attachmentUrl && (
            <div className="flex items-center justify-between gap-2.5 rounded-xl bg-[var(--surface)] p-2.5 ring-1 ring-[var(--border)]">
              <div className="flex min-w-0 items-center gap-2">
                <IllustratedIcon name="courseReading" size={21} className="shrink-0 text-[var(--brand-blue)]" />
                <span className="truncate text-[11.5px] font-bold text-[var(--label)]">
                  {session.attachmentTitle || 'فایل ضمیمه'}
                </span>
              </div>
              <a
                href={publicMediaUrl(session.attachmentUrl)}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#0a090a] px-3 text-[10.5px] font-extrabold text-white dark:bg-white dark:text-[#0a090a]"
              >
                <Icon name="download" size={11} />
                <span>دانلود</span>
              </a>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export default function CourseSessions({
  sessions = [],
  completedSet,
  lastSessionId = '',
  canTrack = false,
  syllabusOnly = false,
  onPlay,
  onLocked,
  accent = BRAND_BLUE,
}) {
  const reduce = useReducedMotion()
  const [openId, setOpenId] = useState('')
  const [filter, setFilter] = useState('all')
  const [collapsed, setCollapsed] = useState(() => new Set())

  const previewCount = sessions.filter(s => s.isPreview && !s.locked).length
  const totalDuration = groupDuration(sessions)
  const filteredSessions = useMemo(() => {
    if (filter === 'preview') return sessions.filter(s => s.isPreview && !s.locked)
    if (filter === 'remaining' && completedSet) return sessions.filter(s => !completedSet.has(s.id))
    return sessions
  }, [sessions, filter, completedSet])

  const groups = groupSessions(filteredSessions)
  const hasChapters = groups.some(g => g.title)
  const indexOf = new Map(sessions.map((s, i) => [s.id, i]))

  const toggleChapter = title => setCollapsed(prev => {
    const next = new Set(prev)
    if (next.has(title)) next.delete(title)
    else next.add(title)
    return next
  })

  const allCollapsed = hasChapters && groups.every(g => collapsed.has(g.title))
  const toggleAllChapters = () => {
    if (allCollapsed) setCollapsed(new Set())
    else setCollapsed(new Set(groups.map(g => g.title)))
  }

  const rowProps = { accent, onPlay, onLocked, openId, setOpenId, syllabusOnly }

  return (
    <section
      id="course-sessions"
      className="relative space-y-3 border-t border-[var(--border)] pt-6"
    >
      {/* Header Row */}
      <CardHeader
        title={syllabusOnly ? 'سرفصل‌های دوره' : 'جلسات دوره'}
        subtitle={`${toPersianDigits(sessions.length)} جلسه${totalDuration ? ` · ${formatDuration(totalDuration)}` : ''}`}
        showSubtitle
        icon="courseLibrary"
        tone="blue"
        size="sm"
        showOpen={false}
        className="!mb-4"
        actions={hasChapters && groups.length > 1 ? (
          <button
            type="button"
            onClick={toggleAllChapters}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue)]"
          >
            <span>{allCollapsed ? 'باز کردن همه' : 'بستن همه'}</span>
          </button>
        ) : undefined}
      />
      {/* Optional Quick Filter Pills when course has >= 5 sessions */}
      {sessions.length >= 5 && (previewCount > 0 || (canTrack && completedSet?.size > 0)) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {[
            { id: 'all', label: `همه (${toPersianDigits(sessions.length)})` },
            ...(previewCount > 0 ? [{ id: 'preview', label: `پیش‌نمایش رایگان (${toPersianDigits(previewCount)})` }] : []),
            ...(canTrack && completedSet?.size > 0
              ? [{ id: 'remaining', label: `باقیمانده (${toPersianDigits(sessions.length - completedSet.size)})` }]
              : []),
          ].map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
                filter === item.id
                  ? 'bg-[#0a090a] text-white dark:bg-white dark:text-[#0a090a]'
                  : 'border border-[var(--border)] bg-transparent text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {sessions.length === 0 ? (
        <p className="m-0 px-4 py-6 text-center text-[12px] font-bold text-[var(--label-3)]">
          جلسه‌ای برای این دوره ثبت نشده است.
        </p>
      ) : filteredSessions.length === 0 ? (
        <div className="px-4 py-6 text-center">
          <p className="m-0 text-[12px] font-bold text-[var(--label-2)]">همه جلسات این بخش تکمیل شده‌اند!</p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-2.5 cursor-pointer rounded-full bg-[var(--surface-2)] px-3.5 py-1.5 text-[11px] font-bold text-[var(--label)]"
          >
            نمایش همه جلسات
          </button>
        </div>
      ) : !hasChapters ? (
        <ol className="m-0 list-none p-0">
          {filteredSessions.map((session, index) => (
            <SessionRow
              key={session.id || index}
              session={session}
              index={indexOf.get(session.id) ?? index}
              isCompleted={!!completedSet?.has(session.id)}
              isLastWatched={lastSessionId === session.id}
              {...rowProps}
            />
          ))}
        </ol>
      ) : (
        <div className="space-y-2.5">
          {groups.map((group, gi) => {
            const open = !collapsed.has(group.title)
            const dur = groupDuration(group.sessions)
            const doneInGroup = completedSet
              ? group.sessions.filter(s => completedSet.has(s.id)).length
              : 0

            return (
              <div
                key={group.title || `g_${gi}`}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/40 px-3"
              >
                <button
                  type="button"
                  onClick={() => toggleChapter(group.title)}
                  aria-expanded={open}
                  className="flex min-h-[54px] w-full cursor-pointer items-center gap-3 py-2.5 text-start"
                >
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-[12px] font-black text-[var(--brand-blue)]"
                    style={{ color: accent }}
                  >
                    {toPersianDigits(gi + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-extrabold text-[var(--label)]">
                      {group.title || 'سایر جلسات'}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-semibold text-[var(--label-3)]">
                      {group.title && <span>{chapterLabel(gi)}</span>}
                      {group.title && <span aria-hidden="true">·</span>}
                      <span>{toPersianDigits(group.sessions.length)} جلسه</span>
                      {dur > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Icon name="clock" size={11} />
                            {formatDuration(dur)}
                          </span>
                        </>
                      )}
                      {canTrack && doneInGroup > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {toPersianDigits(doneInGroup)} تکمیل‌شده
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--surface)] text-[var(--label-2)]">
                    <Icon
                      name="chevronDown"
                      size={13}
                      className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      key="body"
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduce ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.22, ease: [0.32, 0.72, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <ol className="m-0 list-none border-t border-[var(--border)] p-0">
                        {group.sessions.map(session => (
                          <SessionRow
                            key={session.id}
                            session={session}
                            index={indexOf.get(session.id) ?? 0}
                            isCompleted={!!completedSet?.has(session.id)}
                            isLastWatched={lastSessionId === session.id}
                            {...rowProps}
                          />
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
        <div className="rounded-2xl bg-emerald-500/[0.07] px-3.5 py-2.5">
          <p className="m-0 flex items-center gap-2 text-[11.5px] font-bold text-emerald-700 dark:text-emerald-300">
            <Icon name="gift" size={14} className="shrink-0" />
            <span>{toPersianDigits(previewCount)} جلسه پیش‌نمایش رایگان؛ قبل از خرید تماشا کن.</span>
          </p>
        </div>
      )}
    </section>
  )
}
