import { useParams } from 'react-router-dom'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { useVideoCourses, VideoCoursesCatalog } from '@domains/video-courses/index.js'

export default function CoachVideoCoursesView() {
  const { id } = useParams()
  const { courses, loading, error } = useVideoCourses({ coachId: id })
  const coachName = courses.find(course => course.coachName)?.coachName || 'این مربی'

  return (
    <div className="narrow pb-20 text-start" dir="rtl">
      <PageHeader
        title={`دوره‌های ${coachName}`}
        subtitle="دوره‌های ویدیویی منتشرشده توسط این مربی"
        icon="video"
        iconColor="purple"
        backTo={`/coaches/${id}`}
      />

      <VideoCoursesCatalog
        courses={courses}
        loading={loading}
        error={error}
        emptyHint="این مربی هنوز دوره ویدیویی منتشر نکرده است."
      />
    </div>
  )
}
