import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useVideoCourses } from '../hooks/useVideoCourses.js'
import VideoCourseCard from './VideoCourseCard.jsx'
import { sampleVideoCourses } from '../lib/sample-courses.js'

export default function VideoCoursesCarousel() {
  const { courses } = useVideoCourses()
  const playableCourses = courses.filter(course => course.sessionCount > 0)
  const visibleCourses = sampleVideoCourses.map(sample =>
    playableCourses.find(course => (Number(course.price) > 0) === (sample.price > 0)) || sample
  )

  return (
    <section className="mb-4 space-y-3 text-start" dir="rtl" aria-label="دوره‌های ویدیویی">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="video" tone="blue" size="sm" className="shadow-2xs" />
          <h3 className="m-0 min-w-0 truncate text-lg font-extrabold leading-tight tracking-tight text-[var(--label)] sm:text-xl">
            دوره‌های ویدیویی
          </h3>
        </div>

        <Link
          to="/video-courses"
          className="group inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[var(--label-2)] transition-colors hover:bg-blue-500/10 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:text-blue-300"
          aria-label="مشاهده دوره‌های ویدیویی"
        >
          <span>مشاهده</span>
          <Icon
            name="chevronLeft"
            className="text-current transition-transform group-hover:-translate-x-0.5"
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
