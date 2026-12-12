import { Link, useParams } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { useVideoCourse, VideoCourseDetail } from '@domains/video-courses/index.js'

import { upcomingVideoCourses } from '@domains/video-courses/lib/upcoming-courses.js'

function BackLink() {
  return (
    <Link
      to="/video-courses"
      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px] font-black text-[var(--label)]"
    >
      <Icon name="chevronRight" size={13} />
      <span>همه دوره‌ها</span>
    </Link>
  )
}

export default function VideoCourseDetailView() {
  const { id } = useParams()
  const upcoming = upcomingVideoCourses.find(course => course.id === id)
  if (upcoming) return <VideoCourseDetail key={id} course={upcoming} />
  return <RemoteCourseDetail key={id} id={id} />
}

function RemoteCourseDetail({ id }) {
  const { course, loading, error, refresh } = useVideoCourse(id)

  if (loading) {
    return (
      <div className="narrow pb-20 text-start" dir="rtl">
        <div className="px-4 pt-3">
          {/* One block, same footprint as the poster: cover + title + meta band. */}
          <div className="h-[470px] w-full animate-pulse rounded-3xl bg-[var(--surface-2)]" />
        </div>
        <div className="mt-4 space-y-3 px-4">
          <div className="h-20 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
          <div className="h-40 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="narrow py-16 text-center" dir="rtl">
        <Icon name="cloudSlash" size={28} className="mx-auto mb-3 text-[var(--label-3)]" />
        <p className="m-0 mb-4 text-[12px] font-bold text-[var(--label-2)]">{error || 'این دوره پیدا نشد یا هنوز منتشر نشده است.'}</p>
        <BackLink />
      </div>
    )
  }

  return <VideoCourseDetail course={course} onChanged={refresh} />
}
