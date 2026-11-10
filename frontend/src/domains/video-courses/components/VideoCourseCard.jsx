import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration, formatPrice } from '../lib/format.js'

const ACCESS_LABEL = {
  free: 'رایگان',
  premium: 'با اشتراک پریمیوم',
  purchased: 'خریداری‌شده',
  locked: '',
}

function PricePill({ course }) {
  const free = !(Number(course.price) > 0)
  const unlocked = course.access && course.access !== 'locked'
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-black backdrop-blur-md ${
        free || unlocked ? 'bg-emerald-500/90 text-white' : 'bg-black/55 text-white'
      }`}
    >
      {!free && <Icon name={unlocked ? 'checkCircle' : 'lock'} size={10} />}
      <span>{free ? 'رایگان' : formatPrice(course.price)}</span>
    </span>
  )
}

export default function VideoCourseCard({ course, className = '' }) {
  const cover = course.coverImage || ''
  const accent = course.accentColor || '#8b5cf6'
  const accessNote = ACCESS_LABEL[course.access] || ''

  return (
    <Link
      to={`/video-courses/${course.id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs transition-colors hover:border-[var(--label-4)] ${className}`}
    >
      <div className="relative h-32 w-full overflow-hidden sm:h-36">
        {cover ? (
          <img src={cover} alt={course.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backgroundImage: `linear-gradient(150deg, ${accent}3d, transparent 70%)` }}
          >
            <Icon name="video" size={26} className="text-[var(--label-3)]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <PricePill course={course} />
          {course.badge && (
            <span className="whitespace-nowrap rounded-full bg-white/20 px-2 py-1 text-[9.5px] font-black text-white backdrop-blur-md">
              {course.badge}
            </span>
          )}
        </div>

        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white/22 text-white backdrop-blur-md transition-transform group-active:scale-95">
            <Icon name="play" size={18} />
          </span>
        </span>

        {course.level && (
          <span className="absolute bottom-2.5 start-2.5 rounded-full bg-black/50 px-2 py-1 text-[9.5px] font-bold text-white backdrop-blur-md">
            {course.level}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="m-0 line-clamp-1 text-[12.5px] font-black text-[var(--label)]">{course.title}</h3>
        {course.subtitle && (
          <p className="m-0 line-clamp-2 min-h-[2.4em] text-[10.5px] font-bold leading-relaxed text-[var(--label-3)]">
            {course.subtitle}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-bold text-[var(--label-2)]">
          <span className="inline-flex items-center gap-1">
            <Icon name="layers" size={11} />
            {toPersianDigits(course.sessionCount || 0)} جلسه
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="clock" size={11} />
            {formatDuration(course.totalDurationSec)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 border-t border-[var(--border)] pt-2">
          {course.coachPhoto ? (
            <img src={course.coachPhoto} alt="" className="h-4 w-4 rounded-full object-cover" loading="lazy" />
          ) : (
            <Icon name="personCircle" size={14} className="text-[var(--label-3)]" />
          )}
          <span className="min-w-0 flex-1 truncate text-[10px] font-bold text-[var(--label-3)]">
            {course.coachName || 'کانال رسمی بیوپاد'}
          </span>
          {accessNote && <span className="whitespace-nowrap text-[9.5px] font-black" style={{ color: accent }}>{accessNote}</span>}
        </div>
      </div>
    </Link>
  )
}
