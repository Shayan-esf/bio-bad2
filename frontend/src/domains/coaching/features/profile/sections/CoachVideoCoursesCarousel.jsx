import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useVideoCourses, VideoCourseCard } from '@domains/video-courses/index.js'

export function CoachVideoCoursesCarousel({ coach, isFa = true }) {
  const { courses } = useVideoCourses({ coachId: coach?.id || '' })
  if (!coach || courses.length === 0) return null

  return (
    <section className="space-y-3 sm:space-y-3.5" aria-label={isFa ? 'دوره‌های ویدیویی مربی' : 'Coach video courses'}>
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--purple)]/12 text-[var(--purple)]">
            <Icon name="video" size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="m-0 text-[13px] font-black text-[var(--label)] sm:text-sm">
              {isFa ? 'دوره‌های ویدیویی این مربی' : 'Video Courses by This Coach'}
            </h3>
            <p className="m-0 mt-0.5 truncate text-[10px] font-medium text-[var(--label-3)] sm:text-[11px]">
              {isFa
                ? `${toPersianDigits(courses.length)} دوره آموزشی، ساخته‌شده توسط ${coach.name || 'مربی'}`
                : `${courses.length} video courses by ${coach.name || 'this coach'}`}
            </p>
          </div>
        </div>

        <Link
          to={`/coaches/${coach.id}/courses`}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[var(--purple)] transition-colors hover:underline"
        >
          <span>{isFa ? 'مشاهده بیشتر' : 'View more'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
        </Link>
      </div>

      <div className="-mx-2 px-2 sm:mx-0 sm:px-0">
        <div
          className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-0.5 snap-x snap-mandatory scrollbar-none"
          style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
        >
          {courses.map(course => (
            <VideoCourseCard
              key={course.id}
              course={course}
              className="w-[240px] shrink-0 snap-start sm:w-[260px]"
            />
          ))}
        </div>
      </div>
    </section>
  )
}
