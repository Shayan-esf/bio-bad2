import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CourseHero from './CourseHero.jsx'
import CourseCoach from './CourseCoach.jsx'
import CourseSessions from './CourseSessions.jsx'
import CourseAttachments from './CourseAttachments.jsx'
import CourseFaq from './CourseFaq.jsx'
import CoursePurchase from './CoursePurchase.jsx'
import SessionPlayer from './SessionPlayer.jsx'
import { BRAND_BLUE } from '../../lib/brand.js'
import { formatPrice } from '../../lib/format.js'

const AVATAR_HUES = ['#f59e0b', '#10b981', '#0ea5e9', '#a855f7']

function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px 0px' }}
      transition={{ duration: 0.45, delay, ease: [0.32, 0.72, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const BAR_SCRIM = 'linear-gradient(to top, var(--bg) 55%, color-mix(in srgb, var(--bg) 70%, transparent) 78%, transparent)'

function Shimmer() {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ x: '-160%' }}
      animate={{ x: '460%' }}
      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2.6, ease: 'easeInOut' }}
      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
    />
  )
}

/* One adaptive CTA for every access state: watch (free/purchased), watch via subscription
   (premium), paid purchase, and the pending-approval wait. CoursePurchase owns the sheet but
   renders no bar of its own, so exactly one fixed footer is ever on screen. */
function StartBar({ course, pending, onStart, onBuy }) {
  const nav = useNavigate()
  const access = course?.access || 'locked'
  const unlocked = access !== 'locked'
  const price = Number(course?.price) || 0

  let body
  if (unlocked) {
    body = (
      <div className="pointer-events-auto mx-auto max-w-md">
        {access === 'premium' && (
          <div className="mb-2 flex items-center justify-center gap-1.5 text-[10.5px] font-black text-[var(--brand-blue)]">
            <Icon name="crown" size={13} />
            <span>با اشتراک پریمیوم باز شده است</span>
          </div>
        )}
        <button
          type="button"
          onClick={onStart}
          className="relative flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-full text-[13.5px] font-black text-white shadow-xl transition-transform active:scale-[0.98]"
          style={{ backgroundImage: 'linear-gradient(to left, #60a5fa, #3b82f6 45%, #155dfc)', boxShadow: '0 10px 32px -8px rgba(21,93,252,0.55)' }}
        >
          <Shimmer />
          <Icon name="play" size={16} className="relative" />
          <span className="relative">شروع تماشا</span>
        </button>
      </div>
    )
  } else if (pending) {
    body = (
      <div className="pointer-events-auto mx-auto max-w-md">
        <button
          type="button"
          disabled
          className="flex h-13 w-full cursor-default items-center justify-center gap-2 rounded-full bg-amber-500/15 text-[13px] font-black text-amber-700 dark:text-amber-400"
        >
          <Icon name="hourglass" size={16} />
          <span>در انتظار تأیید ادمین</span>
        </button>
        <p className="m-0 mt-2 text-center text-[10px] font-bold leading-relaxed text-[var(--label-3)]">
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
          className="relative flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-full text-[13.5px] font-black text-stone-950 shadow-xl transition-transform active:scale-[0.98]"
          style={{ backgroundImage: 'linear-gradient(to left, #34d399, #10b981 45%, #059669)', boxShadow: '0 10px 32px -8px rgba(16,185,129,0.6)' }}
        >
          <Shimmer />
          <Icon name="lock" size={16} className="relative" />
          <span className="relative">خرید دوره · {formatPrice(price)}</span>
        </button>
        <button
          type="button"
          onClick={() => nav('/subscription/plans')}
          className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[12px] font-black text-[var(--label)] shadow-xs transition-transform active:scale-[0.98]"
        >
          <Icon name="crown" size={15} className="text-[var(--brand-blue)]" />
          <span>باز کردن با اشتراک پریمیوم</span>
        </button>
      </div>
    )
  }

  return (
    <footer
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pt-5"
      style={{ paddingBottom: 'calc(14px + var(--sab))', backgroundImage: BAR_SCRIM }}
    >
      {body}
    </footer>
  )
}

export default function VideoCourseDetail({ course, onChanged }) {
  const [playing, setPlaying] = useState(null)
  const [purchaseSignal, setPurchaseSignal] = useState(0)
  const [purchasePending, setPurchasePending] = useState(course?.purchaseStatus === 'pending')
  const highlights = Array.isArray(course.highlights) ? course.highlights : []
  const accent = BRAND_BLUE
  const buyers = Number(course.buyersCount) || 0
  const firstPlayable = (course.sessions || []).find(s => !s.locked && (s.videoUrl || s.textContent))
  const access = course?.access || 'locked'
  const barPad = access !== 'locked' ? 108 : purchasePending ? 128 : 192

  const startWatching = () => {
    if (firstPlayable) setPlaying(firstPlayable)
    else if (course.introVideoUrl) setPlaying({ title: 'ویدیو معرفی دوره', videoUrl: course.introVideoUrl, description: course.subtitle })
  }

  return (
    <div className="narrow text-start" dir="rtl">
      <CourseHero
        course={course}
        onPlayIntro={() => setPlaying({ title: 'ویدیو معرفی دوره', videoUrl: course.introVideoUrl, description: course.subtitle })}
      />

      <div className="mt-4 space-y-3.5" style={{ paddingBottom: barPad }}>
        <Reveal><CourseCoach course={course} accent={accent} /></Reveal>

        {highlights.length > 0 && (
          <Reveal>
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xs">
              <h2 className="m-0 mb-2.5 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
                <Icon name="sparkles" size={14} style={{ color: accent }} />
                <span>چی یاد می‌گیری؟</span>
              </h2>
              <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                {highlights.map(item => (
                  <li key={item} className="flex items-start gap-1.5 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
                    <Icon name="checkCircle" size={13} className="mt-0.5 shrink-0 text-[var(--green)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        )}

        <Reveal delay={0.05}>
          <CourseSessions
            sessions={course.sessions}
            accent={accent}
            onPlay={session => setPlaying(session)}
            onLocked={() => setPurchaseSignal(n => n + 1)}
          />
        </Reveal>

        {Array.isArray(course.attachments) && course.attachments.length > 0 && (
          <Reveal delay={0.07}>
            <CourseAttachments
              attachments={course.attachments}
              accent={accent}
              onLocked={() => setPurchaseSignal(n => n + 1)}
            />
          </Reveal>
        )}

        {course.description && (
          <Reveal>
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xs">
              <h2 className="m-0 mb-2 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
                <Icon name="note" size={14} style={{ color: accent }} />
                <span>توضیحات دوره</span>
              </h2>
              <p className="m-0 whitespace-pre-line text-[11px] font-bold leading-7 text-[var(--label-2)]">{course.description}</p>
            </section>
          </Reveal>
        )}

        {buyers > 0 && (
          <Reveal>
            <section className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-3.5">
              <div className="flex shrink-0 items-center">
                {AVATAR_HUES.map((hue, i) => (
                  <span
                    key={hue}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--surface)] text-white"
                    style={{ backgroundColor: hue, marginInlineStart: i ? -10 : 0 }}
                  >
                    <Icon name="person" size={12} />
                  </span>
                ))}
              </div>
              <p className="m-0 text-[11px] font-bold leading-relaxed text-[var(--label-2)]">
                {toPersianDigits(buyers.toLocaleString('fa-IR'))} نفر این دوره را تهیه کرده‌اند
                <span className="mt-0.5 block text-[10px] font-medium text-[var(--label-3)]">تو هم می‌توانی نفر بعدی باشی.</span>
              </p>
            </section>
          </Reveal>
        )}

        <Reveal><CourseFaq faqs={course.faqs} /></Reveal>
      </div>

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
        onStart={startWatching}
        onBuy={() => setPurchaseSignal(n => n + 1)}
      />

      {playing && (
        <SessionPlayer session={playing} poster={course.coverImage} onClose={() => setPlaying(null)} />
      )}
    </div>
  )
}
