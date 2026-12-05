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
        subtitle="آموزش‌های ویدیویی بیوپاد و مربی‌ها؛ رایگان یا با خرید تک‌دوره"
        icon="video"
        iconColor="purple"
        backTo="/home"
      />

      {!loading && !error && courses.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[11.5px] font-bold text-[var(--label-2)] shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)]">
          <span className="inline-flex items-center gap-1.5 font-black text-[var(--label)]">
            <Icon name="video" size={14} className="text-[var(--brand-blue)]" />
            <span>{toPersianDigits(courses.length)} دوره</span>
          </span>
          <span aria-hidden="true" className="text-[var(--label-3)]">·</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf9f1] px-2 py-0.5 text-[10.5px] font-black text-[#15803d]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
            <span>{toPersianDigits(freeCount)} دوره رایگان</span>
          </span>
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
