import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatPrice } from '../lib/format.js'
import { BRAND_BLUE } from '../lib/brand.js'

function AccessChip({ course }) {
  const price = Number(course.price) || 0
  const base =
    'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black backdrop-blur-md'
  if (course.access === 'purchased') {
    return (
      <span className={`${base} bg-emerald-500/90 text-white`}>
        <Icon name="checkCircle" size={10} />
        <span>خریداری‌شده</span>
      </span>
    )
  }
  if (course.access === 'premium') return <span className={`${base} bg-purple-600/85 text-white`}>پریمیوم</span>
  if (price > 0) {
    return <span className={`${base} border border-white/10 bg-black/55 text-amber-300`}>{formatPrice(price)}</span>
  }
  return <span className={`${base} bg-emerald-500/90 text-white`}>رایگان</span>
}

export default function VideoCourseCard({ course, className = '' }) {
  const cover = course.coverImage || ''
  // the old seed default was purple; the brand is blue
  const accent = course.accentColor && course.accentColor !== '#8b5cf6' ? course.accentColor : BRAND_BLUE

  return (
    <Link
      to={`/video-courses/${encodeURIComponent(course.id)}`}
      className={`group relative block h-[194px] shrink-0 snap-start overflow-hidden rounded-[14px] border border-black/10 shadow-md transition-shadow hover:shadow-xl dark:border-white/10 ${className}`}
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
          style={{ backgroundImage: `linear-gradient(150deg, ${accent}66, #0c0a14 78%)` }}
        >
          <Icon name="video" size={34} className="text-white/25" />
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/25" />
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-40 blur-2xl"
        style={{ backgroundColor: accent }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-3.5 text-start">
        <div className="flex items-start justify-between gap-1.5">
          <AccessChip course={course} />
          {course.badge && (
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-white/15 bg-white/15 px-1.5 py-0.5 text-[9px] font-bold text-white/90 backdrop-blur-md">
              {course.badge}
            </span>
          )}
        </div>

        <div className="space-y-0.5">
          <h3 className="m-0 line-clamp-2 text-sm font-black leading-snug text-white drop-shadow-sm sm:text-[15px]">
            {course.title}
          </h3>
          <div className="flex items-center gap-2 text-[10.5px] font-bold text-white/85">
            <span className="flex min-w-0 items-center gap-1">
              <Icon name="personCircle" size={12} className="shrink-0 text-white/60" />
              <span className="truncate">{course.coachName || course.categoryLabel || 'دوره ویدیویی'}</span>
            </span>
            {course.sessionCount > 0 && (
              <span className="shrink-0 whitespace-nowrap text-white/60">
                {toPersianDigits(course.sessionCount || 0)} جلسه
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
