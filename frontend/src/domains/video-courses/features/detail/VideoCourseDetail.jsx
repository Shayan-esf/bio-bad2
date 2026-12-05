import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import CourseHero from './CourseHero.jsx'
import CourseCoach from './CourseCoach.jsx'
import CourseSessions from './CourseSessions.jsx'
import CourseAttachments from './CourseAttachments.jsx'
import CourseFaq from './CourseFaq.jsx'
import CoursePurchase from './CoursePurchase.jsx'
import SessionPlayer from './SessionPlayer.jsx'
import { useCourseBookmarks, useCourseProgress } from '../../hooks/useCourseProgress.js'
import { BRAND_BLUE } from '../../lib/brand.js'
import { formatDuration, formatPrice } from '../../lib/format.js'

const AVATAR_HUES = ['#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6']
const BAR_SCRIM = 'linear-gradient(to top, var(--bg) 60%, color-mix(in srgb, var(--bg) 78%, transparent) 82%, transparent)'
const SEGMENTS = 20

function Reveal({ children, delay = 0, className = '' }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-36px 0px' }}
      transition={{ duration: reduce ? 0 : 0.38, delay, ease: [0.32, 0.72, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function ProgressCard({ completedCount, totalCount, percent, nextSession, onResume }) {
  const filledCount = Math.round((percent / 100) * SEGMENTS)
  const doneAll = totalCount > 0 && completedCount >= totalCount

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]">
      {/* Subtle Activity Mint Atmospheric Glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-10 -top-12 h-36 w-36 rounded-full opacity-80 blur-3xl dark:opacity-20"
        style={{ background: 'radial-gradient(circle, #dcfce7 0%, transparent 72%)' }}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-[#dcfce7] text-[#15803d] dark:bg-emerald-500/15 dark:text-emerald-300">
              <Icon name={doneAll ? 'trophy' : 'target'} size={18} />
            </span>
            <div>
              <h2 className="m-0 text-[16px] font-black text-[var(--label)]">پیشرفت شما در دوره</h2>
              <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
                {doneAll ? 'تمام جلسات با موفقیت تکمیل شد' : 'ذخیره خودکار روی دستگاه شما'}
              </p>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-black"
            style={
              doneAll
                ? { backgroundColor: '#eaf9f1', color: '#15803d' }
                : completedCount > 0
                  ? { backgroundColor: '#e0f2fe', color: '#0369a1' }
                  : { backgroundColor: '#f3f4f6', color: '#374151' }
            }
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: doneAll ? '#22c55e' : completedCount > 0 ? '#0ea5e9' : '#6b7280' }}
            />
            <span>{toPersianDigits(percent)}٪</span>
          </span>
        </div>

        {/* Hero Value & Denominator Anchor */}
        <div className="mt-3.5 flex items-baseline gap-1.5">
          <span className="text-[30px] font-black leading-none text-[var(--label)]">
            {toPersianDigits(completedCount)}
          </span>
          <span className="text-[14px] font-medium text-[var(--label-2)]">
            / {toPersianDigits(totalCount)} جلسه تکمیل‌شده
          </span>
        </div>

        {/* Segmented Pill Progress Bar (DESIGN.md 3.4) */}
        <div className="mt-3 flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: SEGMENTS }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${
                i < filledCount ? 'bg-[#4dce7c]' : 'bg-[#e5e7eb] dark:bg-white/12'
              }`}
            />
          ))}
        </div>

        {/* Insight Subcard (DESIGN.md Standard) */}
        <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
          <p className="m-0 flex min-w-0 flex-1 items-start gap-2 text-[12px] font-medium leading-6 text-[var(--label-2)]">
            <span aria-hidden="true" className="mt-0.5 shrink-0 text-[13px] font-black text-[var(--brand-blue)]">✦</span>
            <span className="truncate">
              {doneAll
                ? 'آفرین! هر زمان خواستی می‌توانی جلسات را دوباره مرور کنی.'
                : nextSession
                  ? `قدم بعدی: «${nextSession.title}»${Number(nextSession.durationSec) > 0 ? ` (${formatDuration(nextSession.durationSec)})` : ''}`
                  : 'با اولین جلسه، روند یادگیری خودت را شروع کن.'}
            </span>
          </p>
          {nextSession && !doneAll && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl bg-[#0a090a] px-3 py-1.5 text-[11px] font-black text-white transition-transform active:scale-95 dark:bg-white dark:text-[#0a090a]"
            >
              <Icon name="play" size={11} />
              <span>پخش</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

/* One adaptive CTA for every access state: watch (free/purchased), watch via subscription
   (premium), paid purchase, and the pending-approval wait. */
function StartBar({ course, pending, completedCount, nextSession, onStart, onBuy }) {
  const nav = useNavigate()
  const access = course?.access || 'locked'
  const unlocked = access !== 'locked'
  const price = Number(course?.price) || 0

  let body
  if (unlocked) {
    const resumeLabel = completedCount > 0 && nextSession
      ? `ادامه تماشا · ${nextSession.title}`
      : 'شروع تماشا'

    body = (
      <div className="pointer-events-auto mx-auto max-w-md">
        {access === 'premium' && (
          <div className="mb-2 flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-[var(--brand-blue)]">
            <Icon name="crown" size={13} />
            <span>با اشتراک پریمیوم باز شده است</span>
          </div>
        )}
        <button
          type="button"
          onClick={onStart}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0a090a] px-4 text-[14px] font-black text-white shadow-[0_12px_28px_-8px_rgba(10,9,10,0.45)] transition-transform active:scale-[0.98] dark:bg-white dark:text-[#0a090a]"
        >
          <Icon name="play" size={16} />
          <span className="truncate">{resumeLabel}</span>
        </button>
      </div>
    )
  } else if (pending) {
    body = (
      <div className="pointer-events-auto mx-auto max-w-md">
        <button
          type="button"
          disabled
          className="flex h-[52px] w-full cursor-default items-center justify-center gap-2 rounded-2xl bg-[#fef3c7] text-[13.5px] font-black text-[#b45309] dark:bg-amber-500/20 dark:text-amber-300"
        >
          <Icon name="hourglass" size={16} />
          <span>در انتظار تأیید ادمین</span>
        </button>
        <p className="m-0 mt-2 text-center text-[11px] font-bold leading-relaxed text-[var(--label-2)]">
          درخواست خرید شما در حال بررسی است؛ پس از تأیید، دوره باز می‌شود.
        </p>
      </div>
    )
  } else {
    body = (
      <div className="pointer-events-auto mx-auto max-w-md">
        <button
          type="button"
          onClick={onBuy}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0a090a] px-4 text-[14px] font-black text-white shadow-[0_12px_28px_-8px_rgba(10,9,10,0.45)] transition-transform active:scale-[0.98] dark:bg-white dark:text-[#0a090a]"
        >
          <Icon name="lock" size={16} />
          <span>خرید دوره · {formatPrice(price)}</span>
        </button>
        <button
          type="button"
          onClick={() => nav('/subscription/plans')}
          className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[12px] font-black text-[var(--label)] shadow-xs transition-transform active:scale-[0.98]"
        >
          <Icon name="crown" size={15} className="text-[var(--brand-blue)]" />
          <span>باز کردن با اشتراک پریمیوم</span>
        </button>
      </div>
    )
  }

  return (
    <footer
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pt-6"
      style={{ paddingBottom: 'calc(14px + var(--sab))', backgroundImage: BAR_SCRIM }}
    >
      {body}
    </footer>
  )
}

export default function VideoCourseDetail({ course, onChanged, previewMode = false }) {
  const toast = useUI(s => s.toast)
  const [playing, setPlaying] = useState(null)
  const [purchaseSignal, setPurchaseSignal] = useState(0)
  const [purchasePending, setPurchasePending] = useState(course?.purchaseStatus === 'pending')

  const sessions = Array.isArray(course.sessions) ? course.sessions : []
  const highlights = Array.isArray(course.highlights) ? course.highlights : []
  const attachments = Array.isArray(course.attachments) ? course.attachments : []
  const faqs = Array.isArray(course.faqs) ? course.faqs : []
  const accent = BRAND_BLUE
  const buyers = Number(course.buyersCount) || 0
  const access = course?.access || 'locked'
  const unlocked = access !== 'locked'

  const progress = useCourseProgress(previewMode ? '' : course.id, sessions)
  const { isBookmarked, toggleBookmark } = useCourseBookmarks()
  const bookmarked = !previewMode && isBookmarked(course.id)

  const handleBookmark = () => {
    const added = toggleBookmark(course.id)
    toast(added ? 'دوره به نشان‌شده‌ها اضافه شد' : 'دوره از نشان‌شده‌ها حذف شد')
  }

  const openSession = session => {
    if (!session) return
    if (!previewMode && session.id) progress.setLastSession(session.id)
    setPlaying(session)
  }

  const startWatching = () => {
    if (progress.nextSession) openSession(progress.nextSession)
    else if (course.introVideoUrl) {
      setPlaying({ title: 'ویدیو معرفی دوره', videoUrl: course.introVideoUrl, description: course.subtitle })
    }
  }

  const jumpLinks = [
    { id: 'course-sessions', label: 'سرفصل‌ها', show: sessions.length > 0 },
    { id: 'course-attachments', label: 'فایل‌ها', show: attachments.length > 0 },
    { id: 'course-description', label: 'توضیحات', show: !!course.description },
    { id: 'course-faq', label: 'سوالات متداول', show: faqs.length > 0 },
  ].filter(item => item.show)

  const scrollToSection = id => {
    if (typeof document === 'undefined') return
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const barPad = previewMode ? 24 : unlocked ? 112 : purchasePending ? 132 : 196

  return (
    <div className="narrow text-start" dir="rtl">
      <CourseHero
        course={course}
        bookmarked={bookmarked}
        onToggleBookmark={previewMode ? undefined : handleBookmark}
        onPlayIntro={() => setPlaying({ title: 'ویدیو معرفی دوره', videoUrl: course.introVideoUrl, description: course.subtitle })}
      />

      {/* Quick Section Navigation Strip */}
      {jumpLinks.length >= 2 && (
        <nav
          aria-label="بخش‌های دوره"
          className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {jumpLinks.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="shrink-0 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[11.5px] font-extrabold text-[var(--label-2)] shadow-2xs transition-colors hover:text-[var(--label)] active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}

      <div className="mt-4 space-y-4" style={{ paddingBottom: barPad }}>
        {/* Student Progress & Insight Card (Ever Health Standard) */}
        {unlocked && sessions.length > 0 && !previewMode && (
          <Reveal>
            <ProgressCard
              completedCount={progress.completedCount}
              totalCount={progress.totalCount}
              percent={progress.percent}
              nextSession={progress.nextSession}
              onResume={startWatching}
            />
          </Reveal>
        )}

        <Reveal><CourseCoach course={course} accent={accent} /></Reveal>

        {highlights.length > 0 && (
          <Reveal>
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]">
              <div className="mb-3.5 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-[#ffedd5] text-[#f97316] dark:bg-orange-500/15 dark:text-orange-300">
                  <Icon name="sparkles" size={18} />
                </span>
                <div>
                  <h2 className="m-0 text-[16px] font-black text-[var(--label)]">چی یاد می‌گیری؟</h2>
                  <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">دستاوردهای کلیدی این دوره</p>
                </div>
              </div>
              <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
                {highlights.map(item => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-[12.5px] font-semibold leading-6 text-[var(--label)]"
                  >
                    <Icon name="checkCircle" size={15} className="mt-1 shrink-0 text-[#22c55e]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        )}

        <Reveal delay={0.04}>
          <CourseSessions
            sessions={sessions}
            completedSet={previewMode ? undefined : progress.completedSet}
            lastSessionId={previewMode ? '' : progress.lastSessionId}
            canTrack={unlocked && !previewMode}
            accent={accent}
            onPlay={openSession}
            onLocked={() => { if (!previewMode) setPurchaseSignal(n => n + 1) }}
            onToggleComplete={progress.toggleCompleted}
          />
        </Reveal>

        {attachments.length > 0 && (
          <Reveal delay={0.05}>
            <CourseAttachments
              attachments={attachments}
              accent={accent}
              onLocked={() => { if (!previewMode) setPurchaseSignal(n => n + 1) }}
            />
          </Reveal>
        )}

        {course.description && (
          <Reveal>
            <section
              id="course-description"
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-[#f3e8ff] text-[#7131f5] dark:bg-purple-500/15 dark:text-purple-300">
                  <Icon name="note" size={18} />
                </span>
                <div>
                  <h2 className="m-0 text-[16px] font-black text-[var(--label)]">توضیحات دوره</h2>
                  <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">معرفی کامل و ساختار آموزش</p>
                </div>
              </div>
              <p className="m-0 whitespace-pre-line text-[13px] font-medium leading-7 text-[var(--label-2)] [text-wrap:pretty]">
                {course.description}
              </p>
            </section>
          </Reveal>
        )}

        {buyers > 0 && (
          <Reveal>
            <section className="flex items-center gap-3.5 rounded-3xl border border-emerald-500/20 bg-[#eaf9f1]/70 p-4 dark:bg-emerald-500/10">
              <div className="flex shrink-0 items-center">
                {AVATAR_HUES.map((hue, i) => (
                  <span
                    key={hue}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--surface)] text-white shadow-xs"
                    style={{ backgroundColor: hue, marginInlineStart: i ? -10 : 0 }}
                  >
                    <Icon name="person" size={13} />
                  </span>
                ))}
              </div>
              <p className="m-0 text-[12.5px] font-extrabold leading-relaxed text-[var(--label)]">
                {toPersianDigits(buyers.toLocaleString('fa-IR'))} نفر این دوره را تهیه کرده‌اند
                <span className="mt-0.5 block text-[11.5px] font-medium text-[var(--label-2)]">
                  تو هم می‌توانی نفر بعدی باشی.
                </span>
              </p>
            </section>
          </Reveal>
        )}

        <Reveal><CourseFaq faqs={faqs} /></Reveal>
      </div>

      {!previewMode && (
        <>
          <CoursePurchase
            course={course}
            onChanged={onChanged}
            openSignal={purchaseSignal}
            pending={purchasePending}
            onPendingChange={setPurchasePending}
          />
          <StartBar
            course={course}
            pending={purchasePending}
            completedCount={progress.completedCount}
            nextSession={progress.nextSession}
            onStart={startWatching}
            onBuy={() => setPurchaseSignal(n => n + 1)}
          />
        </>
      )}

      {playing && (
        <SessionPlayer
          session={playing}
          sessions={sessions}
          poster={course.coverImage}
          completedSet={previewMode ? undefined : progress.completedSet}
          initialTime={playing.id ? progress.positions[playing.id] || 0 : 0}
          note={playing.id ? progress.notes[playing.id] || '' : ''}
          onSelectSession={openSession}
          onLockedSession={() => { if (!previewMode) setPurchaseSignal(n => n + 1) }}
          onToggleComplete={unlocked && !previewMode ? progress.toggleCompleted : undefined}
          onMarkComplete={unlocked && !previewMode ? progress.markCompleted : undefined}
          onTimeUpdate={previewMode ? undefined : progress.savePosition}
          onSaveNote={previewMode ? undefined : progress.saveNote}
          onClose={() => setPlaying(null)}
        />
      )}
    </div>
  )
}
