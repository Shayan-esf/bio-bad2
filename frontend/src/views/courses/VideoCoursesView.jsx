import PageHeader from '@shared/ui/PageHeader.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useVideoCourses } from '@domains/video-courses/index.js'
import { VideoCoursesCatalog } from '@domains/video-courses/index.js'

export default function VideoCoursesView() {
  const { courses, loading, error } = useVideoCourses()
  const freeCount = courses.filter(course => !(Number(course.price) > 0)).length

  return (
    <div className="narrow pb-20 text-start" dir="rtl">
      <PageHeader
        title="دوره‌های ویدیویی"
        subtitle="آموزش‌های ویدیویی بیوپاد و مربی‌ها؛ رایگان یا با خرید تک‌دوره"
        icon="video"
        iconColor="purple"
        backTo="/home"
      />

      {!loading && !error && courses.length > 0 && (
        <p className="mb-3 flex items-center gap-1.5 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[10.5px] font-bold text-[var(--label-2)]">
          <span className="font-black text-[var(--label)]">{toPersianDigits(courses.length)} دوره</span>
          <span aria-hidden="true">·</span>
          <span>{toPersianDigits(freeCount)} دوره رایگان</span>
        </p>
      )}

      <VideoCoursesCatalog courses={courses} loading={loading} error={error} />
    </div>
  )
}
