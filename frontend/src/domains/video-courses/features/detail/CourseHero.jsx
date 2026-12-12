import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import HeroNavigation, { HeroGlassButton as GlassButton } from '@shared/ui/HeroNavigation.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { COMING_SOON_LABEL } from '../../lib/upcoming-courses.js'
import './course-hero.css'

const ACCESS_META = {
  free: { label: 'رایگان', pillClass: 'bg-white/90 text-slate-950' },
  purchased: { label: 'خریداری‌شده', pillClass: 'bg-emerald-300/95 text-slate-950' },
  premium: { label: 'پریمیوم', pillClass: 'bg-amber-300/95 text-slate-950' },
  locked: { label: 'پولی', pillClass: 'bg-white/90 text-slate-950' },
}

const EASE = [0.32, 0.72, 0, 1]
const FALLBACK_BG = 'linear-gradient(155deg, #0f172a 0%, #1e3a8a 52%, #0a1938 100%)'

export default function CourseHero({ course, bookmarked = false, onToggleBookmark, onPlayIntro }) {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const reduce = useReducedMotion()
  const [brokenSrc, setBrokenSrc] = useState(null)
  const [scrolled, setScrolled] = useState(() => window.scrollY > 16)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  const back = () => (window.history.length > 1 ? nav(-1) : nav('/video-courses'))

  const hasIntro = !course.isUpcoming && !!course.introVideoUrl
  const price = Number(course.price) || 0
  let accessMeta = ACCESS_META[course.access] || (price > 0 ? ACCESS_META.locked : ACCESS_META.free)
  if (course.isSample) accessMeta = { label: 'پیش‌نمایش نمونه', pillClass: 'bg-white/90 text-slate-950' }
  if (course.isUpcoming) accessMeta = { label: COMING_SOON_LABEL, pillClass: 'bg-slate-950/85 text-white ring-white/25' }
  const showCover = !!course.coverImage && brokenSrc !== course.coverImage

  const share = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    try {
      if (navigator.share) {
        await navigator.share({ title: course.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast('لینک دوره کپی شد')
    } catch {
      toast('اشتراک‌گذاری انجام نشد')
    }
  }


  return (
    <div className="-mx-4 -mt-4 sm:mx-0 sm:mt-0" style={{ paddingTop: 'var(--sat, 0px)' }}>
      {scrolled && createPortal(
        <div className="course-scrolled-header" dir="rtl">
          <PageHeader
            title={course.title}
            sticky={false}
            onBack={back}
            onShare={share}
            actions={onToggleBookmark && (
              <button
                type="button"
                className="iconbtn page-header-btn"
                aria-label={bookmarked ? 'حذف از نشان‌شده‌ها' : 'نشان کردن'}
                aria-pressed={bookmarked}
                onClick={onToggleBookmark}
              >
                <Icon name={bookmarked ? 'bookmarkFill' : 'bookmark'} size={16} />
              </button>
            )}
          />
        </div>, document.body,
      )}
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.36, ease: EASE }}
        className="relative isolate flex min-h-[320px] w-full flex-col justify-between overflow-hidden rounded-none bg-slate-950 p-4 text-start text-white shadow-none ring-0 sm:rounded-3xl sm:border-0 sm:shadow-[0_14px_38px_-14px_rgba(15,23,42,0.45)] sm:ring-1 sm:ring-black/10 dark:sm:ring-white/10 sm:min-h-[360px] sm:p-5"
      >
        {/* Full-Bleed Cover Image */}
        {showCover ? (
          <img
            src={publicMediaUrl(course.coverImage)}
            alt={course.title}
            loading="eager"
            fetchPriority="high"
            onError={() => setBrokenSrc(course.coverImage)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${course.isUpcoming ? 'object-[center_34%]' : 'object-center'}`}
          />
        ) : (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ backgroundImage: FALLBACK_BG }}>
            <span
              className="absolute inset-0"
              style={{ background: 'radial-gradient(75% 85% at 85% 5%, rgba(147,197,253,0.38), transparent 60%)' }}
            />
            <Icon name="video" size={130} className="absolute -end-4 top-8 text-white/10" />
          </span>
        )}

        {/* Progressive Backdrop Blur behind Lower Content Zone */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] backdrop-blur-md"
          style={{
            maskImage: 'linear-gradient(to top, black 0%, black 48%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, black 0%, black 48%, transparent 100%)',
          }}
        />

        {/* Smooth Dark Legibility Scrim */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-3 bg-gradient-to-b from-transparent to-[var(--bg)] sm:hidden"
        />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 via-52% to-slate-950/25"
        />

        {/* Top Navigation & Actions */}
        <div className={scrolled ? 'invisible' : ''} inert={scrolled}>
        <HeroNavigation onBack={back}>
            {onToggleBookmark && (
              <GlassButton
                label={bookmarked ? 'حذف از نشان‌شده‌ها' : 'ذخیره دوره'}
                active={bookmarked}
                onClick={onToggleBookmark}
              >
                <Icon name={bookmarked ? 'bookmarkFill' : 'bookmark'} size={16} />
              </GlassButton>
            )}
            <GlassButton label="اشتراک‌گذاری دوره" onClick={share}>
              <Icon name="share" size={16} />
            </GlassButton>
        </HeroNavigation>
        </div>

        {/* Center Play Intro Button */}
        {hasIntro && (
          <div className="relative z-10 my-auto flex items-center justify-center py-4">
            <button
              type="button"
              onClick={onPlayIntro}
              aria-label="پخش ویدیو معرفی"
              className="group grid h-14 w-14 cursor-pointer place-items-center rounded-full bg-white/95 text-slate-950 shadow-[0_12px_30px_-6px_rgba(0,0,0,0.55)] ring-4 ring-white/20 backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
            >
              <Icon name="play" size={22} className="ms-0.5" />
            </button>
          </div>
        )}

        {/* Unified Bottom Content — Pill, Title, Subtitle & Meta */}
        <div className="relative z-10 mt-auto flex w-full flex-col items-start gap-2.5 pt-6">
          <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[11px] font-extrabold shadow-xs ring-1 ring-black/5 backdrop-blur-md ${accessMeta.pillClass}`}>
            {accessMeta.label}
          </span>

          <h1 className="m-0 line-clamp-2 text-[20px] font-black leading-[1.35] tracking-tight text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.55)] [text-wrap:balance] sm:text-[24px]">
            {course.title}
          </h1>

          {course.subtitle && (
            <p className="m-0 line-clamp-2 text-[12.5px] font-medium leading-[1.65] text-white/80 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] [text-wrap:pretty] sm:text-[13px]">
              {course.subtitle}
            </p>
          )}

          <div dir="rtl" className="mt-0.5 flex w-full items-center justify-between gap-3 border-t border-white/12 pt-2.5">
            <span className="truncate text-[11px] font-semibold text-white/90">محتوای رسمی بیوپاد</span>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[11px] font-semibold tabular-nums text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="layers" size={13} className="shrink-0 text-white/75" />
              <span>{toPersianDigits(course.sessionCount || 0)} جلسه</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="chart" size={13} className="shrink-0 text-white/75" />
              <span>{course.level || 'همه سطوح'}</span>
            </span>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  )
}
