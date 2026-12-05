import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { BRAND_BLUE } from '../../lib/brand.js'

const ACCESS_META = {
  free: { label: 'رایگان', bg: '#eaf9f1', text: '#15803d', dot: '#22c55e' },
  purchased: { label: 'خریداری‌شده', bg: '#eaf9f1', text: '#15803d', dot: '#22c55e' },
  premium: { label: 'پریمیوم', bg: '#e0f2fe', text: '#0369a1', dot: '#0ea5e9' },
  locked: { label: 'قفل', bg: '#fef3c7', text: '#b45309', dot: '#f59e0b' },
}

const EASE = [0.32, 0.72, 0, 1]
const FALLBACK_BG = 'linear-gradient(155deg, #1d4ed8 0%, #155dfc 48%, #0a257a 100%)'

function compactDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0))
  if (!sec) return '—'
  if (sec < 60) return `${toPersianDigits(sec)} ثانیه`
  const mins = Math.round(sec / 60)
  if (mins < 60) return `${toPersianDigits(mins)} دقیقه`
  const hours = Math.floor(mins / 60)
  const rest = mins % 60
  return rest
    ? `${toPersianDigits(hours)}:${toPersianDigits(String(rest).padStart(2, '0'))}`
    : `${toPersianDigits(hours)} ساعت`
}

function GlassButton({ label, active = false, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active || undefined}
      className={`grid h-10 w-10 place-items-center rounded-full border backdrop-blur-md transition-all active:scale-95 ${
        active
          ? 'border-white/50 bg-white text-[#0a090a] shadow-md'
          : 'border-white/25 bg-black/40 text-white hover:bg-black/55'
      }`}
    >
      {children}
    </button>
  )
}

function MetricCell({ icon, value, label, pill }) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1 px-1.5 py-3 text-center">
      <Icon name={icon} size={14} className="text-[var(--label-3)]" />
      {pill ? (
        <span
          className="inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-black"
          style={{ backgroundColor: pill.bg, color: pill.text }}
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: pill.dot }} />
          <span className="truncate">{value}</span>
        </span>
      ) : (
        <span className="max-w-full truncate text-[14px] font-black leading-tight text-[var(--label)]">
          {value}
        </span>
      )}
      <span className="max-w-full truncate text-[10px] font-bold text-[var(--label-3)]">{label}</span>
    </div>
  )
}

export default function CourseHero({ course, bookmarked = false, onToggleBookmark, onPlayIntro }) {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const reduce = useReducedMotion()
  const [brokenSrc, setBrokenSrc] = useState(null)

  const hasIntro = !!course.introVideoUrl
  const price = Number(course.price) || 0
  const accessMeta = course.isSample
    ? { label: 'پیش‌نمایش نمونه', bg: '#e0f2fe', text: '#0369a1', dot: '#0ea5e9' }
    : ACCESS_META[course.access] || (price > 0 ? ACCESS_META.locked : ACCESS_META.free)
  const badge = course.categoryLabel || course.badge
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
    <div style={{ paddingTop: 'max(12px, var(--sat))' }}>
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
        className="relative isolate w-full overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_12px_36px_-14px_rgba(10,15,30,0.14)]"
      >
        {/* Cover & Cinematic Video Preview Stage */}
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9]">
          {showCover ? (
            <img
              src={publicMediaUrl(course.coverImage)}
              alt={course.title}
              loading="eager"
              fetchPriority="high"
              onError={() => setBrokenSrc(course.coverImage)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ backgroundImage: FALLBACK_BG }}>
              <span
                className="absolute inset-0"
                style={{ background: 'radial-gradient(75% 85% at 85% 5%, rgba(147,197,253,0.48), transparent 60%)' }}
              />
              <span
                className="absolute inset-0"
                style={{ background: 'radial-gradient(85% 90% at 20% 105%, rgba(4,16,52,0.65), transparent 62%)' }}
              />
              <Icon name="video" size={140} className="absolute -end-6 top-8 text-white/10" />
            </span>
          )}

          {/* Balanced Dark Readability Scrim */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30"
          />

          {/* Top Navigation & Actions */}
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-3.5">
            <GlassButton
              label="بازگشت"
              onClick={() => (window.history.length > 1 ? nav(-1) : nav('/video-courses'))}
            >
              <Icon name="chevronRight" size={18} />
            </GlassButton>

            <div className="flex items-center gap-2">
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
            </div>
          </div>

          {/* Center Play Intro Button */}
          {hasIntro && (
            <button
              type="button"
              onClick={onPlayIntro}
              aria-label="پخش ویدیو معرفی"
              className="group absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 pb-10"
            >
              <span className="relative grid h-[64px] w-[64px] place-items-center">
                <span aria-hidden="true" className="absolute -inset-3 rounded-full border border-white/25" />
                <span
                  className="relative grid h-[64px] w-[64px] place-items-center rounded-full bg-white text-[#0a090a] shadow-[0_14px_34px_-6px_rgba(0,0,0,0.55)] ring-4 ring-white/25 transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
                >
                  <Icon name="play" size={24} className="ms-0.5" />
                </span>
              </span>
              <span className="rounded-full border border-white/20 bg-black/50 px-3.5 py-1 text-[11px] font-black text-white backdrop-blur-md">
                پخش پیش‌نمایش
              </span>
            </button>
          )}

          {/* Bottom Title & Category Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {badge && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-black text-white shadow-sm"
                  style={{ backgroundColor: BRAND_BLUE }}
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white/90" />
                  <span>{badge}</span>
                </span>
              )}
              {course.isSample && (
                <span className="inline-flex items-center rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-black text-white/95 backdrop-blur-md">
                  دوره نمونه
                </span>
              )}
            </div>
            <h1 className="m-0 line-clamp-2 text-[21px] font-black leading-[1.35] text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.45)] [text-wrap:balance] sm:text-[25px]">
              {course.title}
            </h1>
          </div>
        </div>

        {/* Subtitle */}
        {course.subtitle && (
          <p className="m-0 px-4 py-3.5 text-[13px] font-semibold leading-6 text-[var(--label-2)] [text-wrap:pretty] sm:px-5">
            {course.subtitle}
          </p>
        )}

        {/* 4-Column Ever Health Metric Strip */}
        <div className="grid grid-cols-4 divide-x divide-[var(--border)] border-t border-[var(--border)] bg-[var(--surface-2)]/65 rtl:divide-x-reverse">
          <MetricCell icon="layers" value={toPersianDigits(course.sessionCount || 0)} label="تعداد جلسات" />
          <MetricCell icon="clock" value={compactDuration(course.totalDurationSec)} label="زمان کل" />
          <MetricCell icon="chart" value={course.level || 'همه سطوح'} label="سطح دوره" />
          <MetricCell icon="badgeCheck" value={accessMeta.label} label="دسترسی" pill={accessMeta} />
        </div>
      </motion.section>
    </div>
  )
}
