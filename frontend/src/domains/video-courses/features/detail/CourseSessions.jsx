import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useMemo, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration } from '../../lib/format.js'
import { BRAND_BLUE } from '../../lib/brand.js'
import {
  sessionKind, KIND_LABEL, KIND_ICON, groupSessions, groupDuration, chapterLabel, isOpenable,
} from '../../lib/sessions.js'

function SessionRow({
  session,
  index,
  accent,
  isCompleted,
  isLastWatched,
  canTrack,
  onPlay,
  onLocked,
  onToggleComplete,
  openId,
  setOpenId,
}) {
  const kind = sessionKind(session)
  const openable = isOpenable(session)
  const expanded = openId === session.id
  const preview = session.isPreview && !session.locked

  return (
    <li
      className={`overflow-hidden rounded-2xl border transition-all ${
        isLastWatched && !session.locked
          ? 'border-[var(--brand-blue)]/35 bg-blue-500/[0.04]'
          : preview
            ? 'border-emerald-500/25 bg-[#eaf9f1]/45 dark:bg-emerald-500/10'
            : 'border-[var(--border)] bg-[var(--surface-2)]'
      }`}
    >
      <div className="flex items-center gap-2 p-3">
        <button
          type="button"
          onClick={() => (session.locked ? onLocked?.() : openable ? onPlay?.(session) : undefined)}
          className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-start"
        >
          <span
            className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-[14px] transition-colors ${
              session.locked
                ? 'bg-[var(--surface-3)] text-[var(--label-3)]'
                : isCompleted
                  ? 'bg-[#22c55e] text-white'
                  : 'text-white'
            }`}
            style={session.locked || isCompleted ? undefined : { backgroundColor: accent }}
          >
            <Icon name={session.locked ? 'lock' : isCompleted ? 'check' : KIND_ICON[kind]} size={15} />
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-[13px] font-black text-[var(--label)]">{session.title}</span>
              {session.isPreview && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eaf9f1] px-2 py-0.5 text-[9.5px] font-black text-[#15803d]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
                  پیش‌نمایش رایگان
                </span>
              )}
              {isLastWatched && !session.locked && !isCompleted && (
                <span className="shrink-0 rounded-full bg-[#e0f2fe] px-2 py-0.5 text-[9.5px] font-black text-[#0369a1]">
                  ادامه از اینجا
                </span>
              )}
            </span>

            <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-bold text-[var(--label-3)]">
              <span>جلسه {toPersianDigits(index + 1)}</span>
              <span
                className="rounded-full px-2 py-0.5 text-[9.5px] font-extrabold"
                style={
                  session.locked
                    ? { backgroundColor: 'var(--surface-3)', color: 'var(--label-3)' }
                    : { backgroundColor: `${accent}16`, color: accent }
                }
              >
                {KIND_LABEL[kind]}
              </span>
              {Number(session.durationSec) > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="clock" size={11} />
                  {formatDuration(session.durationSec)}
                </span>
              )}
              {(session.hasAttachment || session.attachmentUrl) && (
                <span className="inline-flex items-center gap-1 font-bold text-[var(--brand-blue)]">
                  <Icon name="fileText" size={11} />
                  <span>فایل ضمیمه</span>
                </span>
              )}
              {session.locked && <span className="text-[var(--label-2)]">عدم دسترسی</span>}
            </span>
          </span>
        </button>

        {/* Quick Complete Toggle for Unlocked Sessions */}
        {canTrack && !session.locked && (
          <button
            type="button"
            onClick={() => onToggleComplete?.(session.id)}
            aria-label={isCompleted ? 'لغو تکمیل جلسه' : 'علامت‌گذاری به عنوان تکمیل‌شده'}
            aria-pressed={isCompleted}
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors active:scale-95 ${
              isCompleted
                ? 'bg-[#eaf9f1] text-[#15803d]'
                : 'bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name={isCompleted ? 'checkCircle' : 'check'} size={15} />
          </button>
        )}

        {(session.description || session.attachmentUrl) && (
          <button
            type="button"
            onClick={() => setOpenId(expanded ? '' : session.id)}
            aria-expanded={expanded}
            aria-label={expanded ? 'بستن توضیح جلسه' : 'نمایش توضیح جلسه'}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-[var(--label-3)] transition-colors hover:text-[var(--label)]"
          >
            <Icon name="chevronDown" size={14} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {expanded && (session.description || session.attachmentUrl) && (
        <div className="space-y-2.5 border-t border-[var(--border)] bg-[var(--surface)]/70 px-3.5 py-3">
          {session.description && (
            <p className="m-0 text-[12px] font-medium leading-6 text-[var(--label-2)] [text-wrap:pretty]">
              {session.description}
            </p>
          )}
          {session.attachmentUrl && (
            <div className="flex items-center justify-between gap-2.5 rounded-xl bg-[var(--surface-2)] p-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <Icon name="fileText" size={14} className="shrink-0 text-[var(--brand-blue)]" />
                <span className="truncate text-[11.5px] font-bold text-[var(--label)]">
                  {session.attachmentTitle || 'فایل ضمیمه'}
                </span>
              </div>
              <a
                href={publicMediaUrl(session.attachmentUrl)}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl bg-[var(--brand-blue)] px-3 py-1.5 text-[10.5px] font-black text-white"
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
  onPlay,
  onLocked,
  onToggleComplete,
  accent = BRAND_BLUE,
}) {
  const reduce = useReducedMotion()
  const [openId, setOpenId] = useState('')
  const [filter, setFilter] = useState('all')
  const [collapsed, setCollapsed] = useState(() => new Set())

  const previewCount = sessions.filter(s => s.isPreview && !s.locked).length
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

  const rowProps = { accent, onPlay, onLocked, onToggleComplete, canTrack, openId, setOpenId }

  return (
    <section
      id="course-sessions"
      className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]"
    >
      {/* Header Row — Ever Health Standard */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border)] p-4">
        <div className="flex items-center gap-3">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
            style={{ backgroundColor: `${accent}18`, color: accent }}
          >
            <Icon name="layers" size={18} />
          </span>
          <div>
            <h2 className="m-0 text-[16px] font-black text-[var(--label)]">جلسات دوره</h2>
            <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
              {toPersianDigits(sessions.length)} جلسه آموزشی
              {previewCount > 0 ? ` · ${toPersianDigits(previewCount)} پیش‌نمایش رایگان` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {hasChapters && groups.length > 1 && (
            <button
              type="button"
              onClick={toggleAllChapters}
              className="rounded-full bg-[var(--surface-3)] px-3 py-1.5 text-[10.5px] font-extrabold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
            >
              {allCollapsed ? 'باز کردن فصل‌ها' : 'بستن فصل‌ها'}
            </button>
          )}
          <span
            className="whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-black text-white"
            style={{ backgroundColor: accent }}
          >
            {toPersianDigits(sessions.length)} جلسه
          </span>
        </div>
      </div>

      {/* Optional Quick Filter Pills when course has >= 5 sessions */}
      {sessions.length >= 5 && (previewCount > 0 || (canTrack && completedSet?.size > 0)) && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] bg-[var(--surface-2)]/50 px-4 py-2.5">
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
              className={`rounded-full px-3 py-1.5 text-[10.5px] font-extrabold transition-colors ${
                filter === item.id
                  ? 'bg-[#0a090a] text-white dark:bg-white dark:text-[#0a090a]'
                  : 'bg-[var(--surface)] text-[var(--label-2)] ring-1 ring-[var(--border)]'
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
            className="mt-2 rounded-full bg-[var(--surface-3)] px-3 py-1 text-[11px] font-black text-[var(--label)]"
          >
            نمایش همه جلسات
          </button>
        </div>
      ) : !hasChapters ? (
        <ol className="m-0 list-none space-y-2.5 p-3.5 sm:p-4">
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
        <div className="space-y-3 p-3.5 sm:p-4">
          {groups.map((group, gi) => {
            const open = !collapsed.has(group.title)
            const dur = groupDuration(group.sessions)
            const doneInGroup = completedSet
              ? group.sessions.filter(s => completedSet.has(s.id)).length
              : 0

            return (
              <div
                key={group.title || `g_${gi}`}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/75"
              >
                <button
                  type="button"
                  onClick={() => toggleChapter(group.title)}
                  aria-expanded={open}
                  className="flex min-h-[56px] w-full items-center gap-3 p-3.5 text-start"
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] text-[12px] font-black text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {toPersianDigits(gi + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-black text-[var(--label)]">
                      {group.title || 'سایر جلسات'}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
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
                          <span className="text-[#15803d] dark:text-emerald-400">
                            {toPersianDigits(doneInGroup)} تکمیل‌شده
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                  <Icon
                    name="chevronDown"
                    size={15}
                    className={`shrink-0 text-[var(--label-3)] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                  />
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
                      <ol className="m-0 list-none space-y-2 border-t border-[var(--border)] bg-[var(--surface)]/65 p-3">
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
        <div className="border-t border-[var(--border)] bg-[var(--surface-2)]/70 px-4 py-3">
          <p className="m-0 flex items-center gap-2 text-[11.5px] font-bold text-[var(--label-2)]">
            <Icon name="gift" size={14} className="shrink-0 text-[#15803d]" />
            <span>{toPersianDigits(previewCount)} جلسه پیش‌نمایش رایگان؛ قبل از خرید تماشا کن.</span>
          </p>
        </div>
      )}
    </section>
  )
}
