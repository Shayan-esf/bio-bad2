import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getCourseProgressSummary } from '../hooks/useCourseProgress.js'
import { formatDuration, formatPrice } from '../lib/format.js'
import { COMING_SOON_LABEL } from '../lib/upcoming-courses.js'

function AccessTag({ course }) {
  const price = Number(course.price) || 0
  const base = 'inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-extrabold tabular-nums shadow-xs ring-1 ring-black/5 backdrop-blur-md'

  if (course.isUpcoming) {
    return <span className={`${base} bg-slate-950/85 text-white ring-white/25`}>{COMING_SOON_LABEL}</span>
  }

  if (course.access === 'purchased') {
    return <span className={`${base} bg-emerald-300/95 text-slate-950`}>خریداری‌شده</span>
  }
  if (course.access === 'premium') {
    return <span className={`${base} bg-amber-300/95 text-slate-950`}>پریمیوم</span>
  }
  if (price > 0) {
    return <span className={`${base} bg-white/90 text-slate-950`}>{formatPrice(price)}</span>
  }
  return <span className={`${base} bg-white/90 text-slate-950`}>رایگان</span>
}

export default function VideoCourseCard({ course, className = '' }) {
  const cover = course.cardCoverImage || course.coverImage || ''
  const progress = course.isUpcoming ? null : getCourseProgressSummary(course.id, Number(course.sessionCount) || 0)

  return (
    <Link
      to={`/video-courses/${encodeURIComponent(course.id)}`}
      className={`group relative isolate flex h-[196px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl bg-slate-950 p-4 text-start shadow-[0_10px_28px_-12px_rgba(15,23,42,0.38)] ring-1 ring-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(15,23,42,0.48)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:ring-white/10 sm:h-[208px] ${className}`}
    >
      {cover ? (
        <img
          src={publicMediaUrl(cover)}
          alt=""
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950"
        >
          <Icon name="video" size={28} className="text-white/20" />
        </div>
      )}

      {/* Progressive Backdrop Blur behind Text Zone */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 backdrop-blur-md ${course.isUpcoming ? 'h-[44%]' : 'h-[68%]'}`}
        style={{
          maskImage: 'linear-gradient(to top, black 0%, black 46%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, black 0%, black 46%, transparent 100%)',
        }}
      />

      {/* Smooth Dark Legibility Scrim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/92 ${course.isUpcoming ? 'via-slate-950/15 via-46% to-transparent' : 'via-slate-950/48 via-50% to-slate-950/15'}`}
      />

      {/* Subtle Inner Rim Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15"
      />

      {/* Top Row — Clean Access Pill (+ Progress Pill only when active) */}
      <div className="relative z-10 flex w-full items-center justify-between gap-2">
        <AccessTag course={course} />

        {progress?.percent > 0 && (
          <span className="inline-flex shrink-0 items-center rounded-full bg-slate-950/65 px-2.5 py-1 text-[11px] font-bold tabular-nums text-emerald-300 ring-1 ring-white/15 backdrop-blur-md">
            {toPersianDigits(progress.percent)}٪ تکمیل
          </span>
        )}
      </div>

      {/* Bottom Content — High-Legibility Title & Scannable Meta */}
      <div className="relative z-10 flex w-full flex-col gap-2.5">
        <h3 className="m-0 line-clamp-2 text-[15.5px] font-black leading-[1.38] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] sm:text-[16.5px]">
          {course.title}
        </h3>

        <div className="flex items-center justify-between gap-2 border-t border-white/12 pt-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold tabular-nums text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
            {course.coachName && (
              <span className="flex min-w-0 items-center gap-1">
                <Icon name="personCircle" size={13} className="shrink-0 text-white/75" />
                <span className="truncate">{course.coachName}</span>
              </span>
            )}
            {course.sessionCount > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
                <Icon name="video" size={12} className="shrink-0 text-white/75" />
                <span>{toPersianDigits(course.sessionCount)} جلسه</span>
              </span>
            )}
            {Number(course.totalDurationSec) > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
                <Icon name="clock" size={12} className="shrink-0 text-white/75" />
                <span>{formatDuration(course.totalDurationSec)}</span>
              </span>
            )}
          </div>

          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/20 backdrop-blur-sm transition-all duration-200 group-hover:-translate-x-0.5 group-hover:bg-white/28"
          >
            <Icon name="chevronLeft" size={13} />
          </span>
        </div>

        {progress?.percent > 0 && (
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-emerald-400 transition-[width] duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        )}
      </div>
    </Link>
  )
}
