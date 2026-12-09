import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getCourseProgressSummary } from '../hooks/useCourseProgress.js'
import { formatDuration, formatPrice } from '../lib/format.js'
import { BRAND_BLUE } from '../lib/brand.js'

function AccessChip({ course }) {
  const price = Number(course.price) || 0
  const base =
    'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-black backdrop-blur-md'

  if (course.access === 'purchased') {
    return (
      <span className={`${base} bg-[#eaf9f1]/95 text-[#15803d]`}>
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
        <span>خریداری‌شده</span>
      </span>
    )
  }
  if (course.access === 'premium') {
    return (
      <span className={`${base} bg-[#e0f2fe]/95 text-[#0369a1]`}>
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#0ea5e9]" />
        <span>پریمیوم</span>
      </span>
    )
  }
  if (price > 0) {
    return (
      <span className={`${base} border border-white/15 bg-black/65 text-amber-200`}>
        {formatPrice(price)}
      </span>
    )
  }
  return (
    <span className={`${base} bg-[#eaf9f1]/95 text-[#15803d]`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
      <span>رایگان</span>
    </span>
  )
}

export default function VideoCourseCard({ course, className = '' }) {
  const cover = course.coverImage || ''
  const accent = course.accentColor && course.accentColor !== '#8b5cf6' ? course.accentColor : BRAND_BLUE
  const progress = getCourseProgressSummary(course.id, Number(course.sessionCount) || 0)

  return (
    <Link
      to={`/video-courses/${encodeURIComponent(course.id)}`}
      className={`group relative block h-[212px] shrink-0 snap-start overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_6px_24px_-6px_rgba(10,15,30,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-10px_rgba(10,15,30,0.2)] ${className}`}
    >
      {cover ? (
        <img
          src={publicMediaUrl(cover)}
          alt=""
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ backgroundImage: `linear-gradient(150deg, ${accent}cc, #0a1433 82%)` }}
        >
          <Icon name="video" size={38} className="text-white/20" />
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/38 to-black/20" />

      <div className="relative z-10 flex h-full flex-col justify-between p-4 text-start">
        <div className="flex items-start justify-between gap-2">
          <AccessChip course={course} />
          <div className="flex items-center gap-1.5">
            {progress.percent > 0 && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-black text-emerald-300 backdrop-blur-md">
                {toPersianDigits(progress.percent)}٪
              </span>
            )}
            {(course.badge || course.level) && (
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-white/20 bg-black/40 px-2 py-0.5 text-[9.5px] font-bold text-white/95 backdrop-blur-md">
                {course.badge || course.level}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="m-0 line-clamp-2 text-[15px] font-black leading-snug text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.45)] sm:text-[16px]">
            {course.title}
          </h3>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold text-white/85">
            <span className="flex min-w-0 items-center gap-1">
              <Icon name="personCircle" size={13} className="shrink-0 text-white/70" />
              <span className="truncate">{course.coachName || course.categoryLabel || 'دوره ویدیویی'}</span>
            </span>
            {course.sessionCount > 0 && (
              <span className="shrink-0 whitespace-nowrap text-white/75">
                {toPersianDigits(course.sessionCount || 0)} جلسه
              </span>
            )}
            {Number(course.totalDurationSec) > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-white/75">
                <Icon name="clock" size={11} />
                <span>{formatDuration(course.totalDurationSec)}</span>
              </span>
            )}
          </div>

          {progress.percent > 0 && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-[#4dce7c] transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
