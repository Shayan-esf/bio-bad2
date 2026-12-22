import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import VideoEmbed from '../../components/VideoEmbed.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration } from '../../lib/format.js'
import { sessionKind, KIND_LABEL, KIND_ICON, isOpenable } from '../../lib/sessions.js'
import { BRAND_BLUE } from '../../lib/brand.js'

const SPEEDS = [0.75, 1, 1.25, 1.5, 2]

function formatSpeed(rate) {
  return `${toPersianDigits(String(rate).replace('.', '٫'))}×`
}

function Article({ text, dark }) {
  const paragraphs = String(text || '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 180))
  return (
    <article>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-black"
          style={{ backgroundColor: `${BRAND_BLUE}22`, color: dark ? '#93c5fd' : BRAND_BLUE }}
        >
          <Icon name="fileText" size={12} />
          <span>درس متنی</span>
        </span>
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${dark ? 'text-white/60' : 'text-[var(--label-2)]'}`}>
          <Icon name="clock" size={11} />
          <span>حدود {toPersianDigits(minutes)} دقیقه مطالعه</span>
        </span>
      </div>
      <div className="space-y-3.5">
        {paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className={`m-0 whitespace-pre-line text-[13.5px] font-medium leading-8 [text-wrap:pretty] ${dark ? 'text-white/88' : 'text-[var(--label)]'}`}
          >
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  )
}

export default function SessionPlayer({
  session,
  sessions = [],
  poster,
  completedSet,
  initialTime = 0,
  note = '',
  onSelectSession,
  onLockedSession,
  onToggleComplete,
  onMarkComplete,
  onTimeUpdate,
  onSaveNote,
  onClose,
}) {
  const videoRef = useRef(null)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isNativeVideo, setIsNativeVideo] = useState(false)
  const [activeTab, setActiveTab] = useState('content')
  const [draftNote, setDraftNote] = useState(note || '')

  useEffect(() => {
    setDraftNote(note || '')
  }, [session?.id, note])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = event => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const currentIndex = useMemo(
    () => (session?.id ? sessions.findIndex(item => item.id === session.id) : -1),
    [sessions, session?.id]
  )
  const prevSession = currentIndex > 0 ? sessions[currentIndex - 1] : null
  const nextSession = currentIndex >= 0 && currentIndex < sessions.length - 1 ? sessions[currentIndex + 1] : null

  if (!session) return null

  const hasVideo = !!String(session.videoUrl || '').trim()
  const hasText = !!String(session.textContent || '').trim()
  const kind = sessionKind(session)
  const dark = hasVideo
  const isCompleted = !!(session.id && completedSet?.has(session.id))
  const canTrack = !!(session.id && onToggleComplete)
  const hasPlaylist = sessions.length > 1 && typeof onSelectSession === 'function'

  const seekBy = delta => {
    const el = videoRef.current
    if (!el || !isNativeVideo) return
    try {
      const target = Math.max(0, Math.min(el.duration || Infinity, (el.currentTime || 0) + delta))
      el.currentTime = target
    } catch {
      // Ignore seek errors
    }
  }

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(playbackRate)
    setPlaybackRate(SPEEDS[(idx + 1) % SPEEDS.length])
  }

  const openNeighbor = target => {
    if (!target) return
    if (target.locked) {
      onClose?.()
      onLockedSession?.()
    } else if (isOpenable(target)) {
      onSelectSession?.(target)
    }
  }

  const handleNoteChange = value => {
    setDraftNote(value)
    if (session.id) onSaveNote?.(session.id, value)
  }

  const tabs = [
    { id: 'content', label: 'توضیحات و محتوا', icon: 'fileText' },
    ...(session.id && onSaveNote ? [{ id: 'notes', label: draftNote.trim() ? 'یادداشت من •' : 'یادداشت من', icon: 'note' }] : []),
    ...(hasPlaylist ? [{ id: 'playlist', label: `جلسات (${toPersianDigits(sessions.length)})`, icon: 'list' }] : []),
  ]

  return (
    <div
      dir="rtl"
      className={`fixed inset-0 z-[80] flex flex-col ${dark ? 'bg-[#090b10] text-white' : 'bg-[var(--bg)] text-[var(--label)]'}`}
      role="dialog"
      aria-modal="true"
      aria-label={session.title || 'پخش ویدیو'}
    >
      {/* Top Theater Header */}
      <header
        className={`flex items-center gap-2.5 px-3.5 pb-2.5 pt-[max(12px,env(safe-area-inset-top,0px))] ${
          dark ? 'border-b border-white/10 bg-[#090b10]/95 backdrop-blur-md' : 'border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پخش‌کننده"
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl transition-transform active:scale-95 ${
            dark ? 'bg-white/10 text-white hover:bg-white/15' : 'bg-[var(--surface-3)] text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="xmark" size={18} />
        </button>

        <div className="min-w-0 flex-1 text-start">
          <div className="flex items-center gap-2">
            {currentIndex >= 0 && (
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${
                  dark ? 'bg-white/12 text-white/80' : 'bg-[var(--surface-3)] text-[var(--label-2)]'
                }`}
              >
                جلسه {toPersianDigits(currentIndex + 1)} از {toPersianDigits(sessions.length)}
              </span>
            )}
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black"
              style={{ backgroundColor: `${BRAND_BLUE}24`, color: dark ? '#93c5fd' : BRAND_BLUE }}
            >
              {KIND_LABEL[kind]}
            </span>
          </div>
          <h2 className={`m-0 mt-0.5 truncate text-[14px] font-black ${dark ? 'text-white' : 'text-[var(--label)]'}`}>
            {session.title || 'پخش ویدیو'}
          </h2>
        </div>

        {canTrack && (
          <button
            type="button"
            onClick={() => onToggleComplete(session.id)}
            aria-pressed={isCompleted}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-2xl px-3 py-2 text-[11px] font-black transition-all active:scale-95 ${
              isCompleted
                ? 'bg-emerald-500 text-white shadow-sm'
                : dark
                  ? 'bg-white/10 text-white/85 hover:bg-white/15'
                  : 'border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label)]'
            }`}
          >
            <Icon name={isCompleted ? 'checkCircle' : 'check'} size={14} />
            <span className="hidden sm:inline">{isCompleted ? 'تکمیل شد' : 'تکمیل جلسه'}</span>
          </button>
        )}
      </header>

      {/* Main Scrollable Stage */}
      <div
        className={`flex-1 overflow-y-auto px-3.5 pt-3 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar]:w-1.5 ${
          dark ? '[&::-webkit-scrollbar-thumb]:bg-white/20' : '[&::-webkit-scrollbar-thumb]:bg-[var(--border)]'
        }`}
      >
        <div className="mx-auto w-full max-w-3xl space-y-3.5 pb-6">
          {/* Video Stage */}
          {hasVideo && (
            <div className="space-y-2.5">
              <VideoEmbed
                url={session.videoUrl}
                title={session.title}
                poster={poster}
                rounded="rounded-2xl ring-1 ring-white/10 shadow-2xl"
                playbackRate={playbackRate}
                initialTime={initialTime}
                videoRef={videoRef}
                onNativeReady={setIsNativeVideo}
                onTimeUpdate={sec => {
                  if (session.id) onTimeUpdate?.(session.id, sec)
                }}
                onEnded={() => {
                  if (session.id) onMarkComplete?.(session.id)
                }}
              />

              {/* Athlete-Friendly Playback Toolbar for Native Videos */}
              {isNativeVideo && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3 py-2 ring-1 ring-white/10">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => seekBy(-10)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-white/10 px-2.5 text-[11px] font-black text-white/90 transition-colors hover:bg-white/15 active:scale-95"
                    >
                      <span>۱۰− ثانیه</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => seekBy(10)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-white/10 px-2.5 text-[11px] font-black text-white/90 transition-colors hover:bg-white/15 active:scale-95"
                    >
                      <span>۱۰+ ثانیه</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={cycleSpeed}
                    aria-label="تغییر سرعت پخش"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/10 px-3 text-[11px] font-black text-white transition-colors hover:bg-white/15 active:scale-95"
                  >
                    <Icon name="timer" size={13} className="text-sky-300" />
                    <span>سرعت: {formatSpeed(playbackRate)}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Segmented Tab Switcher */}
          {tabs.length > 1 && (
            <div
              className={`grid gap-1 rounded-2xl p-1 ${
                dark ? 'bg-white/[0.07] ring-1 ring-white/10' : 'bg-[var(--surface-3)]'
              }`}
              style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
              role="tablist"
            >
              {tabs.map(tab => {
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-black transition-all ${
                      active
                        ? dark
                          ? 'bg-white text-[#0a090a] shadow-sm'
                          : 'bg-[var(--surface)] text-[var(--label)] shadow-xs'
                        : dark
                          ? 'text-white/65 hover:text-white'
                          : 'text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    <Icon name={tab.icon} size={13} />
                    <span className="truncate">{tab.label}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Tab 1: Content, Description, Attachment & Text Lesson */}
          {activeTab === 'content' && (
            <div className="space-y-3">
              {session.description && (
                <div
                  className={`rounded-2xl p-4 text-start ${
                    dark ? 'bg-white/[0.06] ring-1 ring-white/10' : 'border border-[var(--border)] bg-[var(--surface)] shadow-xs'
                  }`}
                >
                  <h3 className={`m-0 mb-1.5 text-[12px] font-black ${dark ? 'text-white/90' : 'text-[var(--label)]'}`}>
                    درباره این جلسه
                  </h3>
                  <p className={`m-0 text-[12.5px] font-medium leading-7 [text-wrap:pretty] ${dark ? 'text-white/75' : 'text-[var(--label-2)]'}`}>
                    {session.description}
                  </p>
                </div>
              )}

              {session.attachmentUrl && (
                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 ${
                    dark ? 'bg-white/[0.08] ring-1 ring-white/15' : 'border border-[var(--border)] bg-[var(--surface)] shadow-xs'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3 text-start">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-[14px] ${dark ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-500/12 text-blue-600'}`}>
                      <IllustratedIcon name="courseReading" size={27} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`truncate text-[12.5px] font-black ${dark ? 'text-white' : 'text-[var(--label)]'}`}>
                          {session.attachmentTitle || 'فایل ضمیمه جلسه'}
                        </span>
                        <span className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase ${dark ? 'bg-white/15 text-white/85' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          {session.attachmentType || 'فایل'}
                        </span>
                      </div>
                      <span className={`mt-0.5 block text-[10.5px] font-medium ${dark ? 'text-white/60' : 'text-[var(--label-3)]'}`}>
                        فایل تکمیلی و تمرینی این جلسه
                      </span>
                    </div>
                  </div>
                  <a
                    href={publicMediaUrl(session.attachmentUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand-blue)] px-3.5 py-2 text-[11.5px] font-black text-white shadow-md transition-transform active:scale-95"
                  >
                    <Icon name="download" size={13} />
                    <span>دانلود فایل</span>
                  </a>
                </div>
              )}

              {hasText && (
                <div
                  className={`rounded-2xl p-4 sm:p-5 text-start ${
                    dark ? 'bg-white/[0.06] ring-1 ring-white/10' : 'border border-[var(--border)] bg-[var(--surface)] shadow-xs'
                  }`}
                >
                  <Article text={session.textContent} dark={dark} />
                </div>
              )}

              {!hasVideo && !hasText && !session.description && (
                <div className={`grid place-items-center gap-2 py-20 text-center ${dark ? 'text-white/55' : 'text-[var(--label-3)]'}`}>
                  <IllustratedIcon name="video" size={45} />
                  <span className="text-[12px] font-bold">محتوایی برای این جلسه ثبت نشده است.</span>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Personal Notes */}
          {activeTab === 'notes' && (
            <div
              className={`rounded-2xl p-4 text-start ${
                dark ? 'bg-white/[0.06] ring-1 ring-white/10' : 'border border-[var(--border)] bg-[var(--surface)] shadow-xs'
              }`}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className={`text-[12.5px] font-black ${dark ? 'text-white' : 'text-[var(--label)]'}`}>
                  یادداشت شخصی شما برای این جلسه
                </span>
                <span className={`text-[10.5px] font-bold ${dark ? 'text-emerald-300/80' : 'text-emerald-600'}`}>
                  ذخیره خودکار روی دستگاه
                </span>
              </div>
              <textarea
                value={draftNote}
                onChange={event => handleNoteChange(event.target.value)}
                rows={6}
                placeholder="نکات فرم حرکت، وزنه پیشنهادی، تنفس یا یادآوری برای تمرین بعدی را اینجا بنویس…"
                className={`w-full rounded-2xl border p-3.5 text-[13px] font-medium leading-7 outline-hidden transition-colors ${
                  dark
                    ? 'border-white/15 bg-black/40 text-white placeholder:text-white/40 focus:border-blue-400'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-[var(--brand-blue)]'
                }`}
              />
            </div>
          )}

          {/* Tab 3: In-Player Playlist */}
          {activeTab === 'playlist' && hasPlaylist && (
            <ol className="m-0 list-none space-y-2 p-0">
              {sessions.map((item, idx) => {
                const isCurrent = item.id === session.id
                const done = completedSet?.has(item.id)
                const itemKind = sessionKind(item)
                return (
                  <li key={item.id || idx}>
                    <button
                      type="button"
                      onClick={() => openNeighbor(item)}
                      className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl p-3 text-start transition-all active:scale-[0.99] ${
                        isCurrent
                          ? dark
                            ? 'bg-blue-500/20 ring-1 ring-blue-400/50'
                            : 'border border-[var(--brand-blue)]/40 bg-blue-500/8'
                          : dark
                            ? 'bg-white/[0.05] hover:bg-white/[0.09]'
                            : 'border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[11px] font-black ${
                          item.locked
                            ? dark ? 'bg-white/10 text-white/40' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                            : done
                              ? 'bg-emerald-500 text-white'
                              : isCurrent
                                ? 'bg-[var(--brand-blue)] text-white'
                                : dark ? 'bg-white/12 text-white/85' : 'bg-[var(--surface-3)] text-[var(--label)]'
                        }`}
                      >
                        {item.locked ? (
                          <Icon name="lock" size={14} />
                        ) : done ? (
                          <Icon name="check" size={15} />
                        ) : (
                          <IllustratedIcon name={KIND_ICON[itemKind]} size={22} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className={`truncate text-[12.5px] font-black ${dark ? 'text-white' : 'text-[var(--label)]'}`}>
                          {toPersianDigits(idx + 1)}. {item.title}
                        </div>
                        <div className={`mt-0.5 flex items-center gap-2 text-[10.5px] font-bold ${dark ? 'text-white/55' : 'text-[var(--label-3)]'}`}>
                          <span>{KIND_LABEL[itemKind]}</span>
                          {Number(item.durationSec) > 0 && <span>· {formatDuration(item.durationSec)}</span>}
                          {item.locked && <span>· قفل</span>}
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </div>

      {/* Bottom Navigation Footer (Prev / Next Session) */}
      <footer
        className={`border-t px-3.5 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-2.5 ${
          dark ? 'border-white/10 bg-[#090b10]/95' : 'border-[var(--border)] bg-[var(--surface)]/95'
        }`}
      >
        {hasPlaylist ? (
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
            <button
              type="button"
              disabled={!prevSession}
              onClick={() => openNeighbor(prevSession)}
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 text-[12px] font-black transition-all active:scale-[0.98] disabled:opacity-35 ${
                dark ? 'bg-white/10 text-white' : 'border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label)]'
              }`}
            >
              <Icon name="chevronRight" size={15} />
              <span className="truncate">جلسه قبلی</span>
            </button>
            <button
              type="button"
              disabled={!nextSession}
              onClick={() => openNeighbor(nextSession)}
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 text-[12px] font-black transition-all active:scale-[0.98] disabled:opacity-35 ${
                dark ? 'bg-white text-[#0a090a]' : 'bg-[#0a090a] text-white dark:bg-white dark:text-[#0a090a]'
              }`}
            >
              <span className="truncate">{nextSession?.locked ? 'جلسه بعدی (قفل)' : 'جلسه بعدی'}</span>
              <Icon name={nextSession?.locked ? 'lock' : 'chevronLeft'} size={15} />
            </button>
          </div>
        ) : (
          <p className={`m-0 text-center text-[10.5px] font-bold ${dark ? 'text-white/45' : 'text-[var(--label-3)]'}`}>
            برای بستن، دکمه بالا یا کلید Esc را بزن.
          </p>
        )}
      </footer>
    </div>
  )
}
