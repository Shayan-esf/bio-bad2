import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getCourseProgressSummary } from '../hooks/useCourseProgress.js'
import { formatDuration, formatPrice } from '../lib/format.js'
import { BRAND_BLUE } from '../lib/brand.js'

function AccessTag({ course }) {
  const price = Number(course.price) || 0
  const base = 'inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-black/55 px-2 py-1 text-xs font-medium tabular-nums text-white'

  if (course.access === 'purchased') {
    return <span className={base}>خریداری‌شده</span>
  }
  if (course.access === 'premium') {
    return <span className={base}>پریمیوم</span>
  }
  if (price > 0) {
    return <span className={base}>{formatPrice(price)}</span>
  }
  return <span className={base}>رایگان</span>
}

export default function VideoCourseCard({ course, className = '' }) {
  const cover = course.coverImage || ''
  const progress = getCourseProgressSummary(course.id, Number(course.sessionCount) || 0)
  const tagLabel = course.categoryLabel || course.badge || course.level

  return (
    <Link
      to={`/video-courses/${encodeURIComponent(course.id)}`}
      className={`group relative block h-44 shrink-0 snap-start overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0a090a] transition-[border-color,transform] duration-200 hover:border-[var(--label-3)] active:scale-[0.98] sm:h-48 ${className}`}
    >
      {cover ? (
        <img
          src={publicMediaUrl(cover)}
          alt=""
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ backgroundColor: '#111827' }}
        >
          <Icon name="video" size={24} className="text-white/25" />
        </div>
      )}

      {/* Directional RTL scrim for calm right-side text legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/85 via-black/45 to-black/15" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

      <div className="relative z-10 flex h-full flex-col justify-between p-4 text-start">
        <div className="flex items-start justify-between gap-2">
          <span className="truncate text-xs font-medium text-white/75">
            {course.coachName || 'دوره ویدیویی'}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            {progress.percent > 0 && (
              <span className="text-xs font-medium tabular-nums text-[#4dce7c]">
                {toPersianDigits(progress.percent)}٪
              </span>
            )}
            <AccessTag course={course} />
          </div>
        </div>

        <div className="flex max-w-[90%] flex-col items-start gap-2">
          <h3 className="m-0 line-clamp-2 text-base font-semibold leading-snug text-white">
            {course.title}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {tagLabel && (
              <span
                className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium text-white"
                style={{ backgroundColor: BRAND_BLUE }}
              >
                {tagLabel}
              </span>
            )}
            <div className="flex items-center gap-2 text-xs tabular-nums text-white/85">
              {course.sessionCount > 0 && (
                <span className="whitespace-nowrap">
                  {toPersianDigits(course.sessionCount)} جلسه
                </span>
              )}
              {course.sessionCount > 0 && Number(course.totalDurationSec) > 0 && (
                <span aria-hidden="true" className="text-white/45">·</span>
              )}
              {Number(course.totalDurationSec) > 0 && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Icon name="clock" size={16} className="text-white/75" />
                  <span>{formatDuration(course.totalDurationSec)}</span>
                </span>
              )}
            </div>
          </div>

          {progress.percent > 0 && (
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-[#4dce7c] transition-[width] duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
