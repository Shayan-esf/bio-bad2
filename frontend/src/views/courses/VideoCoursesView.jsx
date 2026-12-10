import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useVideoCourses, VideoCoursesCatalog } from '@domains/video-courses/index.js'

export default function VideoCoursesView() {
  const { courses, loading, error } = useVideoCourses()
  const freeCount = courses.filter(course => !(Number(course.price) > 0)).length
  const totalSessions = courses.reduce((sum, c) => sum + (Number(c.sessionCount) || 0), 0)

  return (
    <div className="narrow pb-20 text-start" dir="rtl">
      <PageHeader
        title="دوره‌های ویدیویی"
        subtitle="آموزش‌های ویدیویی مربی‌ها"
        icon="video"
        iconColor="blue"
        backTo="/home"
      />

      {!loading && !error && courses.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs tabular-nums text-[var(--label-2)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--label)]">
            <Icon name="video" size={16} className="text-[var(--label-2)]" />
            <span>{toPersianDigits(courses.length)} دوره</span>
          </span>
          <span aria-hidden="true" className="text-[var(--label-3)]">·</span>
          <span>{toPersianDigits(freeCount)} دوره رایگان</span>
          {totalSessions > 0 && (
            <>
              <span aria-hidden="true" className="text-[var(--label-3)]">·</span>
              <span>{toPersianDigits(totalSessions)} جلسه آموزشی</span>
            </>
          )}
        </div>
      )}

      <VideoCoursesCatalog courses={courses} loading={loading} error={error} />
    </div>
  )
}
