import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useVideoCourses } from '../hooks/useVideoCourses.js'
import VideoCourseCard from './VideoCourseCard.jsx'
import { sampleVideoCourses } from '../lib/sample-courses.js'

export default function VideoCoursesCarousel() {
  const { courses } = useVideoCourses()
  const playableCourses = courses.filter(course => course.sessionCount > 0)
  const visibleCourses = sampleVideoCourses.map(sample =>
    playableCourses.find(course => (Number(course.price) > 0) === (sample.price > 0)) || sample
  )
  const showingSamples = visibleCourses.every(course => course.isSample)

  return (
    <section className="mb-4 space-y-3 text-start" dir="rtl" aria-label="دوره‌های ویدیویی">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="video" tone="purple" size="md" className="shadow-2xs" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black leading-snug tracking-tight text-[var(--label)] sm:text-[15px]">دوره‌های ویدیویی</h3>
            <p className="m-0 mt-0.5 text-xs leading-relaxed text-[var(--label-2)]" role="status">
              {showingSamples
                ? 'دو دورهٔ نمونه با جلسات قابل پخش'
                : `${toPersianDigits(visibleCourses.length)} دورهٔ آموزشی، جلسه به جلسه`}
            </p>
          </div>
        </div>

        <Link
          to="/video-courses"
          className="group inline-flex shrink-0 cursor-pointer items-center gap-0.5 py-1 text-xs font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
          aria-label="مشاهده دوره‌های ویدیویی"
        >
          <span>مشاهده</span>
          <Icon
            name="chevronLeft"
            size={11}
            className="opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
          />
        </Link>
      </div>

      <div className="min-w-0">
        <div
          className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-0.5 snap-x snap-mandatory scrollbar-none"
          style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
        >
          {visibleCourses.map(course => (
            <VideoCourseCard
              key={course.id}
              course={course}
              className="w-[min(82%,315px)] sm:w-[calc((100%_-_0.75rem)/2)]"
            />
          ))}
        </div>
      </div>
    </section>
  )
}
