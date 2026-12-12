import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import CourseHero from './CourseHero.jsx'
import CourseSessions from './CourseSessions.jsx'
import CourseAttachments from './CourseAttachments.jsx'
import CourseFaq from './CourseFaq.jsx'
import CoursePurchase from './CoursePurchase.jsx'
import SessionPlayer from './SessionPlayer.jsx'
import { useCourseBookmarks, useCourseProgress } from '../../hooks/useCourseProgress.js'
import { BRAND_BLUE } from '../../lib/brand.js'
import { formatDuration, formatPrice } from '../../lib/format.js'

const BAR_SCRIM = 'linear-gradient(to top, var(--bg) 55%, color-mix(in srgb, var(--bg) 72%, transparent) 80%, transparent)'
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
    <section className="border-t border-[var(--border)] pt-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[24px] font-black leading-none tabular-nums text-[var(--label)]">
            {toPersianDigits(completedCount)}
          </span>
          <span className="text-[13px] font-medium text-[var(--label-2)]">
            از {toPersianDigits(totalCount)} جلسه تکمیل‌شده
          </span>
        </div>

        <span
          className="inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums"
          style={
            doneAll
              ? { backgroundColor: '#eaf9f1', color: '#15803d' }
              : completedCount > 0
                ? { backgroundColor: '#e0f2fe', color: '#0369a1' }
                : { backgroundColor: '#f3f4f6', color: '#374151' }
          }
        >
          {toPersianDigits(percent)}٪
        </span>
      </div>

      {/* Segmented Pill Progress Bar */}
      <div className="mt-3 flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: SEGMENTS }).map((_, i) => (
          <span
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
              i < filledCount ? 'bg-[#4dce7c]' : 'bg-[var(--border)]'
            }`}
          />
        ))}
      </div>

      {/* Insight Line */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="m-0 flex min-w-0 flex-1 items-center gap-2 text-[12px] font-medium leading-6 text-[var(--label-2)]">
          <span aria-hidden="true" className="shrink-0 text-[13px] font-black text-[var(--brand-blue)]">✦</span>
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
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#0a090a] px-3.5 text-[11px] font-extrabold text-white transition-transform active:scale-95 dark:bg-white dark:text-[#0a090a]"
          >
            <Icon name="play" size={11} />
            <span>پخش</span>
          </button>
        )}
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
          <div className="mb-1.5 flex items-center justify-center gap-1.5 text-[11px] font-bold text-[var(--brand-blue)]">
            <Icon name="crown" size={12} />
            <span>با اشتراک پریمیوم باز شده است</span>
          </div>
        )}
        <button
          type="button"
          onClick={onStart}
          className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0a090a] px-5 text-[13.5px] font-black text-white shadow-[0_10px_28px_-6px_rgba(10,9,10,0.45)] transition-transform active:scale-[0.985] dark:bg-white dark:text-[#0a090a]"
        >
          <Icon name="play" size={15} />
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
          className="flex h-[50px] w-full cursor-default items-center justify-center gap-2 rounded-full bg-amber-500/15 text-[13px] font-extrabold text-amber-700 backdrop-blur-md dark:text-amber-300"
        >
          <Icon name="hourglass" size={15} />
          <span>در انتظار تأیید ادمین</span>
        </button>
        <p className="m-0 mt-1.5 text-center text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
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
          className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0a090a] px-5 text-[13.5px] font-black text-white shadow-[0_10px_28px_-6px_rgba(10,9,10,0.45)] transition-transform active:scale-[0.985] dark:bg-white dark:text-[#0a090a]"
        >
          <Icon name="lock" size={15} />
          <span>خرید دوره · {formatPrice(price)}</span>
        </button>
        <button
          type="button"
          onClick={() => nav('/subscription/plans')}
          className="mt-1.5 flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-[11.5px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          <Icon name="crown" size={13} className="text-[var(--brand-blue)]" />
          <span>یا باز کردن با اشتراک پریمیوم</span>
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
  const upcoming = course.isUpcoming
  const canInteract = !previewMode && !upcoming
  const access = course?.access || 'locked'
  const unlocked = !upcoming && access !== 'locked'

  const progress = useCourseProgress(canInteract ? course.id : '', sessions)
  const { isBookmarked, toggleBookmark } = useCourseBookmarks()
  const bookmarked = canInteract && isBookmarked(course.id)

  const handleBookmark = () => {
    const added = toggleBookmark(course.id)
    toast(added ? 'دوره به نشان‌شده‌ها اضافه شد' : 'دوره از نشان‌شده‌ها حذف شد')
  }

  const openSession = session => {
    if (!session || upcoming) return
    if (!previewMode && session.id) progress.setLastSession(session.id)
    setPlaying(session)
  }

  const startWatching = () => {
    if (progress.nextSession) openSession(progress.nextSession)
    else if (course.introVideoUrl) {
      setPlaying({ title: 'ویدیو معرفی دوره', videoUrl: course.introVideoUrl, description: course.subtitle })
    }
  }

  const barPad = !canInteract ? 24 : unlocked ? 112 : purchasePending ? 132 : 196

  return (
    <div className="narrow text-start" dir="rtl">
      <CourseHero
        course={course}
        bookmarked={bookmarked}
        onToggleBookmark={canInteract ? handleBookmark : undefined}
        onPlayIntro={() => setPlaying({ title: 'ویدیو معرفی دوره', videoUrl: course.introVideoUrl, description: course.subtitle })}
      />

      <div className="mt-5 space-y-6" style={{ paddingBottom: barPad }}>
        {upcoming && (
          <div className="flex items-start gap-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-[var(--label-2)]">
            <Icon name="hourglass" size={17} className="mt-0.5 shrink-0 text-[var(--brand-blue)]" />
            <p className="m-0 text-[13px] font-medium leading-6">
              پخش جلسه‌ها پس از انتشار دوره فعال می‌شود. از همین حالا می‌توانی سرفصل‌ها را مرور کنی.
            </p>
          </div>
        )}
        {/* Student Progress & Insight */}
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

        {highlights.length > 0 && (
          <Reveal>
            <section className="border-t border-[var(--border)] pt-6">
              <CardHeader
                title="چی یاد می‌گیری؟"
                icon="sparkles"
                tone="peach"
                size="sm"
                showOpen={false}
              />
              <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
                {highlights.map(item => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 py-0.5 text-[12.5px] font-semibold leading-6 text-[var(--label)]"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                      <Icon name="check" size={11} />
                    </span>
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
            syllabusOnly={upcoming}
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
            <section id="course-description" className="border-t border-[var(--border)] pt-6">
              <CardHeader
                title="توضیحات دوره"
                icon="note"
                tone="purple"
                size="sm"
                showOpen={false}
              />
              <p className="m-0 whitespace-pre-line text-[13px] font-medium leading-[1.85] text-[var(--label-2)] [text-wrap:pretty]">
                {course.description}
              </p>
            </section>
          </Reveal>
        )}

        {buyers > 0 && (
          <Reveal>
            <section className="flex items-center gap-3 border-t border-[var(--border)] pt-5 text-[var(--label)]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <Icon name="badgeCheck" size={18} />
              </span>
              <p className="m-0 text-[13px] font-extrabold leading-relaxed text-[var(--label)]">
                {toPersianDigits(buyers.toLocaleString('fa-IR'))} نفر این دوره را تهیه کرده‌اند
                <span className="mt-0.5 block text-[11.5px] font-medium text-[var(--label-3)]">
                  دسترسی همیشگی به جلسات و بروزرسانی‌های دوره
                </span>
              </p>
            </section>
          </Reveal>
        )}

        <Reveal><CourseFaq faqs={faqs} /></Reveal>
      </div>

      {canInteract && (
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
